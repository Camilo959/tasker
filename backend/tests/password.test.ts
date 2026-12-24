import type { Server } from "node:http";
import type { AddressInfo } from "node:net";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

const { user } = vi.hoisted(() => ({
  user: { findUnique: vi.fn(), update: vi.fn(), create: vi.fn() },
}));
vi.mock("../src/config/db.config", () => ({ prisma: { user } }));

import app from "../src/app";
import { comparePassword, hashPassword } from "../src/utils/hash.util";
import { generateToken } from "../src/utils/jwt.util";

const CURRENT = "contraseña-actual";
const NEW = "contraseña-nueva";

let server: Server;
let baseURL: string;
let users: Record<number, any>;

beforeAll(async () => {
  server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  baseURL = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});
afterAll(() => new Promise((resolve) => server.close(resolve)));

beforeEach(async () => {
  vi.resetAllMocks();
  const password = await hashPassword(CURRENT);
  const base = { isActive: true, tokenVersion: 0, password };
  users = {
    1: { ...base, id: 1, role: "ADMIN" },
    2: { ...base, id: 2, role: "EMPLOYEE" },
    3: { ...base, id: 3, role: "EMPLOYEE" },
  };
  user.findUnique.mockImplementation(async ({ where }) => users[where.id] ?? null);
  user.update.mockImplementation(async ({ where, data }) => {
    const current = users[where.id];
    users[where.id] = {
      ...current,
      password: data.password,
      tokenVersion: current.tokenVersion + data.tokenVersion.increment,
    };
    return users[where.id];
  });
});

const tokenFor = (id: number) =>
  generateToken({
    userId: id,
    role: users[id].role,
    tokenVersion: users[id].tokenVersion,
  });

const request = (method: string, path: string, token: string, body?: object) =>
  fetch(`${baseURL}${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      authorization: `Bearer ${token}`,
    },
    body: body && JSON.stringify(body),
  });

describe("cambio de la contraseña propia", () => {
  const change = (token: string, currentPassword: unknown, newPassword: unknown) =>
    request("PATCH", "/auth/password", token, { currentPassword, newPassword });

  it("guarda la nueva, invalida el token anterior y devuelve uno válido", async () => {
    const oldToken = tokenFor(2);
    const res = await change(oldToken, CURRENT, NEW);
    expect(res.status).toBe(200);
    const { token } = (await res.json()) as { token: string };

    expect(await comparePassword(NEW, users[2].password)).toBe(true);
    expect((await request("GET", "/auth/profile", oldToken)).status).toBe(401);
    expect((await request("GET", "/auth/profile", token)).status).toBe(200);
  });

  it.each([
    ["la actual es incorrecta", "otra-contraseña", NEW],
    ["la nueva es corta", CURRENT, "corta"],
    ["la nueva supera 72 bytes", CURRENT, "ñ".repeat(37)],
    ["la nueva es igual a la actual", CURRENT, CURRENT],
    ["la actual no es texto", { a: 1 }, NEW],
  ])("responde 400 si %s", async (_case, current, next) => {
    expect((await change(tokenFor(2), current, next)).status).toBe(400);
    expect(user.update).not.toHaveBeenCalled();
  });

  it("bloquea tras 10 intentos fallidos, solo a ese usuario", async () => {
    for (let i = 0; i < 10; i++) {
      expect((await change(tokenFor(3), CURRENT, "corta")).status).toBe(400);
    }
    expect((await change(tokenFor(3), CURRENT, NEW)).status).toBe(429);
    expect((await change(tokenFor(1), CURRENT, NEW)).status).toBe(200);
  });
});

describe("restablecimiento por un administrador", () => {
  const reset = (by: number, id: number, password: unknown = NEW) =>
    request("PATCH", `/users/${id}/password`, tokenFor(by), { password });

  it("cambia la contraseña y cierra las sesiones del usuario", async () => {
    const userToken = tokenFor(2);
    expect((await reset(1, 2)).status).toBe(200);
    expect(await comparePassword(NEW, users[2].password)).toBe(true);
    expect((await request("GET", "/auth/profile", userToken)).status).toBe(401);
  });

  it("no lo permite a un EMPLOYEE", async () => {
    expect((await reset(2, 3)).status).toBe(403);
  });

  it("rechaza la cuenta propia y las contraseñas cortas", async () => {
    expect((await reset(1, 1)).status).toBe(400);
    expect((await reset(1, 2, "corta")).status).toBe(400);
    expect(user.update).not.toHaveBeenCalled();
  });

  it("responde 404 si el usuario no existe", async () => {
    expect((await reset(1, 99)).status).toBe(404);
  });
});

it("no crea usuarios con una contraseña corta", async () => {
  const res = await request("POST", "/users", tokenFor(1), {
    name: "Ana",
    email: "ana@example.com",
    password: "corta",
    role: "EMPLOYEE",
  });
  expect(res.status).toBe(400);
  expect(user.create).not.toHaveBeenCalled();
});

import type { Server } from "node:http";
import type { AddressInfo } from "node:net";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

const { findUnique } = vi.hoisted(() => ({ findUnique: vi.fn() }));
vi.mock("../src/config/db.config", () => ({
  prisma: { user: { findUnique, findMany: vi.fn().mockResolvedValue([]) } },
}));

import app from "../src/app";
import { generateToken } from "../src/utils/jwt.util";

let server: Server;
let baseURL: string;

beforeAll(async () => {
  server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  baseURL = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});
afterAll(() => new Promise((resolve) => server.close(resolve)));
beforeEach(() => findUnique.mockReset());

const getUsers = (authorization?: string) =>
  fetch(`${baseURL}/users`, {
    headers: authorization ? { authorization } : {},
  });

const post = (path: string, body: unknown) =>
  fetch(`${baseURL}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

const adminToken = () => `Bearer ${generateToken({ userId: 1, role: "ADMIN", tokenVersion: 0 })}`;

describe("autenticación", () => {
  it("no expone el registro público", async () => {
    const res = await post("/auth/register", {
      name: "x",
      email: "x@example.com",
      password: "secreto",
      role: "ADMIN",
    });
    expect(res.status).toBe(404);
  });

  it("rechaza peticiones sin token o con token inválido", async () => {
    expect((await getUsers()).status).toBe(401);
    expect((await getUsers("Bearer invalido")).status).toBe(401);
  });

  it("permite a un ADMIN activo", async () => {
    findUnique.mockResolvedValue({ id: 1, role: "ADMIN", isActive: true, tokenVersion: 0 });
    expect((await getUsers(adminToken())).status).toBe(200);
  });

  it("rechaza a un usuario desactivado aunque su token sea válido", async () => {
    findUnique.mockResolvedValue({ id: 1, role: "ADMIN", isActive: false, tokenVersion: 0 });
    expect((await getUsers(adminToken())).status).toBe(401);
  });

  it("aplica el rol actual, no el del token", async () => {
    findUnique.mockResolvedValue({ id: 1, role: "EMPLOYEE", isActive: true, tokenVersion: 0 });
    expect((await getUsers(adminToken())).status).toBe(403);
  });

  it("bloquea el login tras 10 intentos fallidos", async () => {
    findUnique.mockResolvedValue(null);
    const credentials = { email: "x@example.com", password: "mala" };
    for (let i = 0; i < 10; i++) {
      const res = await post("/auth/login", credentials);
      expect(res.status).toBe(401);
      expect(await res.json()).toEqual({
        error: "Credenciales incorrectas",
        code: "INVALID_CREDENTIALS",
      });
    }
    expect((await post("/auth/login", credentials)).status).toBe(429);
  });
});

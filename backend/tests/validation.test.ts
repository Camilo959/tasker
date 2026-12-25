import type { Server } from "node:http";
import type { AddressInfo } from "node:net";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

const { prisma } = vi.hoisted(() => {
  const model = () => ({
    findUnique: vi.fn(),
    findMany: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
  });
  return {
    prisma: {
      user: model(),
      department: model(),
      task: model(),
      timeEntry: model(),
    },
  };
});
vi.mock("../src/config/db.config", () => ({ prisma }));

import app from "../src/app";
import { Prisma } from "../generated/prisma";
import { generateToken } from "../src/utils/jwt.util";

const ADMIN = { id: 1, role: "ADMIN", isActive: true, tokenVersion: 0 };
const EMPLOYEE = { id: 2, role: "EMPLOYEE", isActive: true, tokenVersion: 0 };

let server: Server;
let baseURL: string;

beforeAll(async () => {
  server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  baseURL = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});
afterAll(() => new Promise((resolve) => server.close(resolve)));

beforeEach(() => {
  vi.resetAllMocks();
  prisma.user.findUnique.mockImplementation(
    async ({ where }) => [ADMIN, EMPLOYEE].find((u) => u.id === where.id) ?? null
  );
});

const send = async (
  method: string,
  path: string,
  body?: unknown,
  user: typeof ADMIN = ADMIN
) => {
  const token = generateToken({ userId: user.id, role: user.role, tokenVersion: 0 });
  const res = await fetch(`${baseURL}${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      authorization: `Bearer ${token}`,
    },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
  return { status: res.status, body: (await res.json()) as any };
};

describe("datos de entrada no válidos", () => {
  const user = {
    name: "Ana",
    email: "ana@example.com",
    password: "contraseña-larga",
    role: "EMPLOYEE",
  };
  const entry = { taskId: 1, date: "2026-03-10", hoursWorked: 2 };

  it.each<[string, string, string, unknown, string]>([
    ["rol inexistente", "POST", "/users", { ...user, role: "JEFE" }, "El rol debe ser"],
    ["nombre vacío", "POST", "/users", { ...user, name: "  " }, "El nombre es obligatorio"],
    ["email sin formato", "POST", "/users", { ...user, email: "ana" }, "El email no es válido"],
    ["carácter nulo", "POST", "/users", { ...user, name: "A\0" }, "caracteres no válidos"],
    ["varios errores", "POST", "/users", {}, "El nombre es obligatorio. El email es obligatorio"],
    ["cuerpo que no es un objeto", "POST", "/users", [], "debe ser un objeto JSON"],
    ["rol nulo al editar", "PATCH", "/users/2", { role: null }, "El rol debe ser"],
    ["estado no booleano", "PATCH", "/users/2", { isActive: "false" }, "isActive"],
    ["id no numérico", "GET", "/users/abc", undefined, "id debe ser"],
    ["id fuera de rango", "GET", "/users/99999999999", undefined, "id debe ser"],
    ["departamento sin nombre", "POST", "/departments", {}, "El nombre es obligatorio"],
    ["título no textual", "POST", "/tasks", { title: 5, assignedToId: 2 }, "El título debe ser un texto"],
    ["responsable no numérico", "POST", "/tasks", { title: "T", assignedToId: "2" }, "El usuario asignado"],
    ["estado de tarea inexistente", "PATCH", "/tasks/1", { status: "OTRO" }, "El estado debe ser"],
    ["filtro no numérico", "GET", "/tasks?assignedToId=abc", undefined, "assignedToId"],
    ["filtro de fecha no válido", "GET", "/tasks?fromDate=ayer", undefined, "fromDate"],
    ["año no admitido", "GET", "/tasks?fromDate=0000-01-01", undefined, "fromDate"],
    ["horas no numéricas", "POST", "/tasks/time-entries", { ...entry, hoursWorked: "dos" }, "deben ser un número"],
    ["horas negativas", "POST", "/tasks/time-entries", { ...entry, hoursWorked: -1 }, "mayor a 0"],
    ["día inexistente", "POST", "/tasks/time-entries", { ...entry, date: "2026-02-30" }, "YYYY-MM-DD"],
    ["registro sin fecha", "POST", "/tasks/time-entries", { taskId: 1, hoursWorked: 2 }, "YYYY-MM-DD"],
    ["reporte sin fechas", "GET", "/reports/date-range", undefined, "startDate debe ser"],
    ["fechas invertidas", "GET", "/reports/general?startDate=2026-03-02&endDate=2026-03-01", undefined, "posterior"],
  ])("%s: responde 400 y no guarda nada", async (_case, method, path, body, message) => {
    const res = await send(method, path, body);
    expect(res).toMatchObject({ status: 400, body: { code: "VALIDATION_ERROR" } });
    expect(res.body.error).toContain(message);
    for (const model of Object.values(prisma)) {
      expect(model.create).not.toHaveBeenCalled();
      expect(model.update).not.toHaveBeenCalled();
    }
  });

  it("rechaza un JSON mal formado", async () => {
    expect(await send("POST", "/users", "{")).toMatchObject({
      status: 400,
      body: { code: "INVALID_JSON" },
    });
  });
});

describe("datos de entrada válidos", () => {
  it("quita los espacios sobrantes y descarta los campos desconocidos", async () => {
    prisma.department.create.mockResolvedValue({});
    await send("POST", "/departments", { name: " Ventas ", id: 7 });
    expect(prisma.department.create).toHaveBeenCalledWith({
      data: { name: "Ventas" },
    });
  });

  it("trata un filtro vacío como ausente", async () => {
    prisma.task.findMany.mockResolvedValue([]);
    expect((await send("GET", "/tasks?assignedToId=&fromDate=")).status).toBe(200);
    expect(prisma.task.findMany.mock.calls[0][0].where).toEqual({});
  });

  it("ignora los campos que un EMPLOYEE no puede cambiar", async () => {
    prisma.task.findUnique.mockResolvedValue({ id: 1, assignedToId: 2 });
    prisma.task.update.mockResolvedValue({ id: 1, timeEntries: [] });
    const res = await send(
      "PATCH",
      "/tasks/1",
      { status: "DONE", title: "Otro", assignedToId: 1 },
      EMPLOYEE
    );
    expect(res.status).toBe(200);
    const { data } = prisma.task.update.mock.calls[0][0];
    expect(data.status).toBe("DONE");
    expect(data.title).toBeUndefined();
    expect(data.assignedToId).toBeUndefined();
  });
});

describe("respuestas de error", () => {
  it("responde 403 al consultar las horas de una tarea ajena", async () => {
    prisma.task.findUnique.mockResolvedValue({ id: 1, assignedToId: 1 });
    expect(
      await send("GET", "/tasks/time-entries/task/1", undefined, EMPLOYEE)
    ).toMatchObject({ status: 403, body: { code: "TIME_ENTRY_VIEW_FORBIDDEN" } });
  });

  it("responde 400 si otra petición creó antes el mismo registro", async () => {
    prisma.department.create.mockRejectedValue(
      new Prisma.PrismaClientKnownRequestError("único", {
        code: "P2002",
        clientVersion: "test",
      })
    );
    expect(await send("POST", "/departments", { name: "Ventas" })).toMatchObject({
      status: 400,
      body: { code: "ALREADY_EXISTS" },
    });
  });

  it("no muestra los detalles de un error inesperado", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    prisma.department.findMany.mockRejectedValue(new Error("detalle interno"));
    expect(await send("GET", "/departments")).toEqual({
      status: 500,
      body: { error: "Error interno del servidor", code: "INTERNAL_ERROR" },
    });
    expect(log).toHaveBeenCalledOnce();
    log.mockRestore();
  });
});

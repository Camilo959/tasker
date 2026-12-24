import { beforeEach, describe, expect, it, vi } from "vitest";

const { prisma } = vi.hoisted(() => ({
  prisma: {
    user: { findUnique: vi.fn() },
    department: { findUnique: vi.fn() },
    task: { findUnique: vi.fn(), update: vi.fn(), delete: vi.fn() },
  },
}));
vi.mock("../src/config/db.config", () => ({ prisma }));

import { Prisma } from "../generated/prisma";
import {
  TaskHasTimeEntriesError,
  tasksService,
} from "../src/services/tasks.service";

beforeEach(() => {
  vi.resetAllMocks();
  prisma.task.findUnique.mockResolvedValue({
    id: 10,
    assignedToId: 1,
    departmentId: 5,
  });
  prisma.task.update.mockResolvedValue({ id: 10, timeEntries: [] });
});

describe("reasignación de tareas", () => {
  const update = (data: object, role = "ADMIN") =>
    tasksService.updateTask(10, data, 1, role);
  const saved = () => prisma.task.update.mock.calls[0][0].data;

  it("cambia el responsable y el departamento", async () => {
    prisma.user.findUnique.mockResolvedValue({ id: 2, isActive: true });
    prisma.department.findUnique.mockResolvedValue({ id: 6 });
    await update({ assignedToId: 2, departmentId: 6 });
    expect(saved()).toMatchObject({ assignedToId: 2, departmentId: 6 });
  });

  it("permite quitar el departamento", async () => {
    await update({ departmentId: null });
    expect(saved().departmentId).toBeNull();
  });

  it("rechaza responsables inexistentes o inactivos", async () => {
    prisma.user.findUnique.mockResolvedValue(null);
    await expect(update({ assignedToId: 2 })).rejects.toThrow("no encontrado");
    prisma.user.findUnique.mockResolvedValue({ id: 2, isActive: false });
    await expect(update({ assignedToId: 2 })).rejects.toThrow("inactivo");
    expect(prisma.task.update).not.toHaveBeenCalled();
  });

  it("permite editar una tarea cuyo responsable actual está inactivo", async () => {
    prisma.user.findUnique.mockResolvedValue({ id: 1, isActive: false });
    await expect(update({ assignedToId: 1 })).resolves.toBeDefined();
  });

  it.each([{ assignedToId: 2 }, { departmentId: null }])(
    "no permite %o a un EMPLOYEE",
    async (data) => {
      await expect(update(data, "EMPLOYEE")).rejects.toThrow("No puedes editar");
    }
  );
});

it("no elimina una tarea con horas registradas", async () => {
  prisma.task.delete.mockRejectedValue(
    new Prisma.PrismaClientKnownRequestError("clave foránea", {
      code: "P2003",
      clientVersion: "test",
    })
  );
  await expect(tasksService.deleteTask(10, 1, "ADMIN")).rejects.toBeInstanceOf(
    TaskHasTimeEntriesError
  );
});

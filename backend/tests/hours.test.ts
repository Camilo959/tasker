import { beforeEach, describe, expect, it, vi } from "vitest";

const { prisma } = vi.hoisted(() => ({
  prisma: {
    user: { findUnique: vi.fn(), findMany: vi.fn(), count: vi.fn() },
    task: {
      findUnique: vi.fn(),
      update: vi.fn(),
      count: vi.fn(),
    },
    department: { count: vi.fn() },
    timeEntry: {
      findMany: vi.fn(),
      findUnique: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      aggregate: vi.fn(),
    },
  },
}));
vi.mock("../src/config/db.config", () => ({ prisma }));

import { reportsService } from "../src/services/reports.service";
import { tasksService } from "../src/services/tasks.service";
import { timeEntriesService } from "../src/services/time-entries.service";

const utc = (value: string) => new Date(`${value}T00:00:00.000Z`);

beforeEach(() => vi.resetAllMocks());

describe("atribución de horas en reportes", () => {
  const task = (id: number, status = "PENDING") => ({
    id,
    title: `Tarea ${id}`,
    status,
    department: null,
  });

  it("cuenta las horas de quien las registró e incluye tareas ajenas en el detalle", async () => {
    prisma.user.findUnique.mockResolvedValue({
      id: 1,
      name: "Ana",
      email: "ana@example.com",
      assignedTasks: [task(10, "DONE"), task(11)],
      timeEntries: [
        { taskId: 10, hoursWorked: 3, task: task(10, "DONE") },
        { taskId: 10, hoursWorked: 1, task: task(10, "DONE") },
        { taskId: 99, hoursWorked: 2, task: task(99) },
      ],
    });

    const report = await reportsService.getTimeReportByUser(1, 1, "EMPLOYEE");

    expect(report.totalHours).toBe(6);
    expect(report.totalTasks).toBe(2);
    expect(report.averageHoursPerTask).toBe(2);
    expect(report.taskDetails.map((t) => [t.taskId, t.hoursSpent])).toEqual([
      [10, 4],
      [11, 0],
      [99, 2],
    ]);
  });

  it("el reporte general suma los registros de cada empleado y filtra con una sola fecha", async () => {
    prisma.user.findMany.mockResolvedValue([
      {
        id: 1,
        name: "Ana",
        email: "ana@example.com",
        assignedTasks: [{ status: "DONE" }],
        timeEntries: [{ hoursWorked: 2.5 }],
      },
      {
        id: 2,
        name: "Luis",
        email: "luis@example.com",
        assignedTasks: [],
        timeEntries: [],
      },
    ]);

    const report = await reportsService.getGeneralTimeReport(
      "ADMIN",
      utc("2026-03-01")
    );

    expect(report.totalHours).toBe(2.5);
    expect(report.employees.map((e) => e.totalHours)).toEqual([2.5, 0]);
    const { include } = prisma.user.findMany.mock.calls[0][0];
    expect(include.timeEntries.where).toEqual({
      date: { gte: utc("2026-03-01") },
    });
  });

  it("el promedio del resumen ejecutivo solo usa horas de empleados", async () => {
    prisma.user.count.mockResolvedValue(2);
    prisma.task.count.mockResolvedValue(0);
    prisma.department.count.mockResolvedValue(0);
    prisma.timeEntry.aggregate.mockImplementation(({ where }) =>
      Promise.resolve({
        _sum: { hoursWorked: where.user?.role === "EMPLOYEE" ? 10 : 16 },
      })
    );

    const summary = await reportsService.getExecutiveSummary("ADMIN");

    expect(summary.totalHoursLastMonth).toBe(16);
    expect(summary.averageHoursPerEmployee).toBe(5);
  });
});

describe("límite diario de horas", () => {
  const create = (hoursWorked: number) =>
    timeEntriesService.createTimeEntry(
      { taskId: 10, date: utc("2026-03-10"), hoursWorked },
      1,
      "EMPLOYEE"
    );

  beforeEach(() => {
    prisma.task.findUnique.mockResolvedValue({ id: 10, assignedToId: 1 });
    prisma.timeEntry.findMany.mockResolvedValue([{ hoursWorked: 8 }]);
    prisma.timeEntry.create.mockResolvedValue({ id: 1 });
  });

  it("consulta exactamente el día de calendario en UTC", async () => {
    await create(4);
    expect(prisma.timeEntry.findMany.mock.calls[0][0].where).toEqual({
      userId: 1,
      date: { gte: utc("2026-03-10"), lt: utc("2026-03-11") },
    });
  });

  it("permite llegar a 12 horas y rechaza superarlas", async () => {
    await expect(create(4)).resolves.toBeDefined();
    await expect(create(4.5)).rejects.toThrow("Límite diario excedido");
  });

  it.each([0, -1, Number.NaN])("rechaza %s horas", async (hours) => {
    await expect(create(hours)).rejects.toThrow("horas trabajadas");
    expect(prisma.timeEntry.create).not.toHaveBeenCalled();
  });
});

describe("fecha de inicio de una tarea", () => {
  const update = async (current: object, data: object) => {
    prisma.task.findUnique.mockResolvedValue({
      id: 10,
      assignedToId: 1,
      startDate: null,
      ...current,
    });
    prisma.task.update.mockResolvedValue({ id: 10, timeEntries: [] });
    await tasksService.updateTask(10, data, 1, "EMPLOYEE");
    return prisma.task.update.mock.calls[0][0].data.startDate;
  };

  it.each(["IN_PROGRESS", "DONE"])("se asigna al pasar a %s", async (status) => {
    expect(await update({}, { status })).toBeInstanceOf(Date);
  });

  it("no cambia si ya estaba asignada", async () => {
    const startDate = utc("2026-03-01");
    expect(
      await update({ startDate }, { status: "IN_PROGRESS" })
    ).toBeUndefined();
  });

  it("no se asigna mientras la tarea sigue pendiente", async () => {
    expect(await update({}, { status: "PENDING" })).toBeUndefined();
  });
});

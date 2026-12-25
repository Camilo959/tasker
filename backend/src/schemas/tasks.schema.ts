import { z } from "zod";
import { TaskStatus } from "../../generated/prisma";
import {
  body,
  dateOnly,
  id,
  idFromText,
  instant,
  optionalQuery,
  requiredText,
  text,
} from "./common.schema";

const title = requiredText("El título");
const description = text("La descripción").nullish();
const assignedToId = id("El usuario asignado");
const departmentId = id("El departamento").nullish();

export const createTaskSchema = body({
  title,
  description,
  assignedToId,
  departmentId,
});

/** Campos de una tarea que puede cambiar un EMPLOYEE; el resto se ignora. */
export const updateTaskAsEmployeeSchema = body({
  status: z
    .enum(TaskStatus, {
      error: "El estado debe ser PENDING, IN_PROGRESS o DONE",
    })
    .optional(),
  startDate: instant("startDate").optional(),
  workDescription: text("La descripción del trabajo").nullish(),
});

export const updateTaskAsAdminSchema = updateTaskAsEmployeeSchema.extend({
  title: title.optional(),
  description,
  assignedToId: assignedToId.optional(),
  departmentId,
});

export const taskFiltersSchema = z.object({
  assignedToId: optionalQuery(idFromText("assignedToId")),
  departmentId: optionalQuery(idFromText("departmentId")),
  fromDate: optionalQuery(instant("fromDate")),
  toDate: optionalQuery(instant("toDate")),
});

const hoursWorked = z
  .number({ error: "Las horas trabajadas deben ser un número" })
  .positive({ error: "Las horas trabajadas deben ser mayor a 0" });

export const createTimeEntrySchema = body({
  taskId: id("La tarea"),
  date: dateOnly("date"),
  hoursWorked,
  description,
});

export const updateTimeEntrySchema = body({
  date: dateOnly("date").optional(),
  hoursWorked: hoursWorked.optional(),
  description,
});

export const taskIdParams = z.object({ taskId: idFromText("taskId") });

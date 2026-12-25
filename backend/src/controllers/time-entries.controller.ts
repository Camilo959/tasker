import { Request, Response } from "express";
import { idParams } from "../schemas/common.schema";
import {
  createTimeEntrySchema,
  taskIdParams,
  updateTimeEntrySchema,
} from "../schemas/tasks.schema";
import { timeEntriesService } from "../services/time-entries.service";

export class TimeEntriesController {
  /**
   * POST /tasks/time-entries - Crear un registro de tiempo
   */
  async create(req: Request, res: Response) {
    const timeEntry = await timeEntriesService.createTimeEntry(
      createTimeEntrySchema.parse(req.body),
      req.user!.userId,
      req.user!.role
    );
    res.status(201).json(timeEntry);
  }

  /**
   * GET /tasks/time-entries/task/:taskId - Obtener registros de una tarea
   */
  async getByTask(req: Request, res: Response) {
    const { taskId } = taskIdParams.parse(req.params);
    const timeEntries = await timeEntriesService.getTimeEntriesByTask(
      taskId,
      req.user!.userId,
      req.user!.role
    );
    res.json(timeEntries);
  }

  /**
   * GET /tasks/time-entries/my - Obtener mis registros de tiempo
   */
  async getMine(req: Request, res: Response) {
    const timeEntries = await timeEntriesService.getMyTimeEntries(
      req.user!.userId,
      req.user!.role
    );
    res.json(timeEntries);
  }

  /**
   * PATCH /tasks/time-entries/:id - Actualizar un registro
   */
  async update(req: Request, res: Response) {
    const { id } = idParams.parse(req.params);
    const timeEntry = await timeEntriesService.updateTimeEntry(
      id,
      updateTimeEntrySchema.parse(req.body),
      req.user!.userId,
      req.user!.role
    );
    res.json(timeEntry);
  }

  /**
   * DELETE /tasks/time-entries/:id - Eliminar un registro
   */
  async delete(req: Request, res: Response) {
    const { id } = idParams.parse(req.params);
    const result = await timeEntriesService.deleteTimeEntry(
      id,
      req.user!.userId,
      req.user!.role
    );
    res.json(result);
  }
}

export const timeEntriesController = new TimeEntriesController();

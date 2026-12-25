import { Request, Response } from "express";
import { idParams } from "../schemas/common.schema";
import {
    createTaskSchema,
    taskFiltersSchema,
    updateTaskAsAdminSchema,
    updateTaskAsEmployeeSchema,
} from "../schemas/tasks.schema";
import { tasksService } from "../services/tasks.service";

export class TasksController {
    async create(req: Request, res: Response) {
        const data = createTaskSchema.parse(req.body);
        const task = await tasksService.createTask({
            ...data,
            requestedById: req.user!.userId,
        });
        res.status(201).json(task);
    }

    async update(req: Request, res: Response) {
        const { id } = idParams.parse(req.params);
        const { userId, role } = req.user!;
        const schema =
            role === "ADMIN" ? updateTaskAsAdminSchema : updateTaskAsEmployeeSchema;

        res.json(
            await tasksService.updateTask(id, schema.parse(req.body), userId, role)
        );
    }

    async getAll(req: Request, res: Response) {
        const tasks = await tasksService.getTasks({
            ...taskFiltersSchema.parse(req.query),
            userRole: req.user!.role,
            userId: req.user!.userId,
        });
        res.json(tasks);
    }

    async getById(req: Request, res: Response) {
        const { id } = idParams.parse(req.params);
        res.json(
            await tasksService.getTaskById(id, req.user!.userId, req.user!.role)
        );
    }

    async delete(req: Request, res: Response) {
        const { id } = idParams.parse(req.params);
        res.json(
            await tasksService.deleteTask(id, req.user!.userId, req.user!.role)
        );
    }
}

export const tasksController = new TasksController();

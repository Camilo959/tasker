import { Request, Response } from "express";
import { idParams } from "../schemas/common.schema";
import { departmentSchema } from "../schemas/departments.schema";
import { departmentsService } from "../services/departments.service";

export class DepartmentsController {
    async getAll(req: Request, res: Response) {
        res.json(await departmentsService.getAllDepartments());
    }

    async getById(req: Request, res: Response) {
        const { id } = idParams.parse(req.params);
        res.json(await departmentsService.getDepartmentById(id));
    }

    async create(req: Request, res: Response) {
        const data = departmentSchema.parse(req.body);
        res.status(201).json(await departmentsService.createDepartment(data));
    }

    async update(req: Request, res: Response) {
        const { id } = idParams.parse(req.params);
        const data = departmentSchema.parse(req.body);
        res.json(await departmentsService.updateDepartment(id, data));
    }

    async delete(req: Request, res: Response) {
        const { id } = idParams.parse(req.params);
        res.json(await departmentsService.deleteDepartment(id));
    }
}

export const departmentsController = new DepartmentsController();

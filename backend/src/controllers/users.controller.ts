import { Request, Response } from "express";
import { idParams } from "../schemas/common.schema";
import {
    createUserSchema,
    resetPasswordSchema,
    updateUserSchema,
} from "../schemas/users.schema";
import { usersService } from "../services/users.service";

export class UsersController {
    async getAll(req: Request, res: Response) {
        res.json(await usersService.getAllUsers());
    }

    async getById(req: Request, res: Response) {
        const { id } = idParams.parse(req.params);
        res.json(await usersService.getUserById(id));
    }

    async create(req: Request, res: Response) {
        const data = createUserSchema.parse(req.body);
        res.status(201).json(await usersService.createUser(data));
    }

    async update(req: Request, res: Response) {
        const { id } = idParams.parse(req.params);
        const data = updateUserSchema.parse(req.body);
        res.json(await usersService.updateUser(id, data));
    }

    async resetPassword(req: Request, res: Response) {
        const { id } = idParams.parse(req.params);
        const { password } = resetPasswordSchema.parse(req.body);
        res.json(await usersService.resetPassword(id, password, req.user!.userId));
    }
}

export const usersController = new UsersController();

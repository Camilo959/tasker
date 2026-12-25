import { Request, Response } from "express";
import { changePasswordSchema, loginSchema } from "../schemas/auth.schema";
import { authService } from "../services/auth.service";

export class AuthController {
    async login(req: Request, res: Response) {
        res.json(await authService.login(loginSchema.parse(req.body)));
    }

    async changePassword(req: Request, res: Response) {
        const { currentPassword, newPassword } = changePasswordSchema.parse(req.body);

        const session = await authService.changePassword(
            req.user!.userId,
            currentPassword,
            newPassword
        );
        res.json(session);
    }

    async getProfile(req: Request, res: Response) {
        res.json(await authService.getProfile(req.user!.userId));
    }
}

export const authController = new AuthController();

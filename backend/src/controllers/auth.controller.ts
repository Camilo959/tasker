import { Request, Response } from "express";
import { authService } from "../services/auth.service";
import { InvalidPasswordError } from "../utils/password.util";

export class AuthController {
    async login(req: Request, res: Response) {
        const { email, password } = req.body;

        // Validación
        if (!email || !password) {
            return res.status(400).json({ error: "Email y contraseña requeridos" });
        }

        try {
            const result = await authService.login({ email, password });
            res.json(result);
        } catch (error: any) {
            if (error.message === "Credenciales incorrectas") {
                return res.status(401).json({ error: error.message });
            }
            res.status(500).json({ error: "Error interno del servidor" });
        }
    }

    async changePassword(req: Request, res: Response) {
        const { currentPassword, newPassword } = req.body ?? {};

        if (typeof currentPassword !== "string" || !currentPassword || !newPassword) {
            return res.status(400).json({ error: "Contraseña actual y nueva requeridas" });
        }

        try {
            const session = await authService.changePassword(
                req.user!.userId,
                currentPassword,
                newPassword
            );
            res.json(session);
        } catch (error: any) {
            // 400 y no 401: la sesión sigue siendo válida
            if (error instanceof InvalidPasswordError) {
                return res.status(400).json({ error: error.message });
            }
            res.status(500).json({ error: "Error al cambiar la contraseña" });
        }
    }

    async getProfile(req: Request, res: Response) {
        try {
            const user = await authService.getProfile(req.user!.userId);
            res.json(user);
        } catch (error: any) {
            if (error.message === "Usuario no encontrado") {
                return res.status(404).json({ error: error.message });
            }
            res.status(500).json({ error: "Error interno del servidor" });
        }
    }
}

export const authController = new AuthController();
import { Request, Response, NextFunction } from "express";
import { AppError } from "../errors/app-error";
import { authService } from "../services/auth.service";
import { verifyToken } from "../utils/jwt.util";

export const authMiddleware = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    const [scheme, token] = req.headers.authorization?.split(" ") ?? [];

    if (scheme !== "Bearer" || !token) {
        throw new AppError("TOKEN_REQUIRED");
    }

    let payload: ReturnType<typeof verifyToken>;
    try {
        payload = verifyToken(token);
    } catch {
        throw new AppError("TOKEN_INVALID");
    }

    // El rol y el estado se leen de la base de datos, no del token, para que
    // desactivar a un usuario o cambiar su rol tenga efecto inmediato.
    const user = await authService.getActiveUser(payload.userId);
    if (!user) {
        throw new AppError("USER_INACTIVE");
    }

    // Cambiar la contraseña invalida los tokens anteriores
    if (payload.tokenVersion !== user.tokenVersion) {
        throw new AppError("SESSION_EXPIRED");
    }

    req.user = { userId: user.id, role: user.role };
    next();
};

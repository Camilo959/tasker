import { Request, Response, NextFunction } from "express";
import { authService } from "../services/auth.service";
import { verifyToken } from "../utils/jwt.util";

export const authMiddleware = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    const [scheme, token] = req.headers.authorization?.split(" ") ?? [];

    if (scheme !== "Bearer" || !token) {
        return res.status(401).json({ error: "Token requerido" });
    }

    let userId: number;
    try {
        userId = verifyToken(token).userId;
    } catch {
        return res.status(401).json({ error: "Token inválido" });
    }

    // El rol y el estado se leen de la base de datos, no del token, para que
    // desactivar a un usuario o cambiar su rol tenga efecto inmediato.
    const user = await authService.getActiveUser(userId);
    if (!user) {
        return res.status(401).json({ error: "Usuario no encontrado o inactivo" });
    }

    req.user = { userId: user.id, role: user.role };
    next();
};

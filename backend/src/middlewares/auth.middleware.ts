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

    let payload: ReturnType<typeof verifyToken>;
    try {
        payload = verifyToken(token);
    } catch {
        return res.status(401).json({ error: "Token inválido" });
    }

    // El rol y el estado se leen de la base de datos, no del token, para que
    // desactivar a un usuario o cambiar su rol tenga efecto inmediato.
    const user = await authService.getActiveUser(payload.userId);
    if (!user) {
        return res.status(401).json({ error: "Usuario no encontrado o inactivo" });
    }

    // Cambiar la contraseña invalida los tokens anteriores
    if (payload.tokenVersion !== user.tokenVersion) {
        return res.status(401).json({ error: "Sesión caducada" });
    }

    req.user = { userId: user.id, role: user.role };
    next();
};

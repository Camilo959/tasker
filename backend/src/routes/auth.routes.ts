import { Router } from "express";
import { authController } from "../controllers/auth.controller";
import { authMiddleware } from "../middlewares/auth.middleware";
import { loginRateLimiter, passwordRateLimiter } from "../middlewares/rate-limit.middleware";

const router = Router();

// Obtener perfil del usuario autenticado
router.get("/profile", authMiddleware, authController.getProfile);
// Cambiar la contraseña propia
router.patch("/password", authMiddleware, passwordRateLimiter, authController.changePassword);
// Login
router.post("/login", loginRateLimiter, authController.login);

export default router;
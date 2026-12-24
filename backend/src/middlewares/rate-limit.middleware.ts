import { rateLimit, type Options } from "express-rate-limit";

const failedAttempts: Partial<Options> = {
  windowMs: 15 * 60 * 1000,
  limit: 10,
  skipSuccessfulRequests: true,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { error: "Demasiados intentos. Inténtalo de nuevo más tarde." },
};

/** Máximo de 10 intentos de login fallidos por IP cada 15 minutos. */
export const loginRateLimiter = rateLimit(failedAttempts);

/** Máximo de 10 cambios de contraseña fallidos por usuario cada 15 minutos. */
export const passwordRateLimiter = rateLimit({
  ...failedAttempts,
  keyGenerator: (req) => String(req.user!.userId),
});

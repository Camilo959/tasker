import type { ErrorRequestHandler, RequestHandler } from "express";
import { ZodError } from "zod";
import { Prisma } from "../../generated/prisma";
import { AppError } from "../errors/app-error";

export const notFoundHandler: RequestHandler = () => {
  throw new AppError("ROUTE_NOT_FOUND");
};

/** Traduce los errores de Prisma y Express que tienen una causa conocida. */
const toAppError = (error: unknown): AppError | null => {
  if (error instanceof AppError) return error;

  // Los servicios ya comprueban estos casos; aquí solo llegan si otra petición
  // cambió los datos entre la comprobación y la escritura.
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2002") return new AppError("ALREADY_EXISTS");
    if (error.code === "P2025") return new AppError("RECORD_NOT_FOUND");
    return null;
  }

  // Errores de Express al leer la petición
  const { status, type } = (error ?? {}) as { status?: unknown; type?: unknown };
  if (type === "entity.parse.failed") return new AppError("INVALID_JSON");
  if (status === 413) return new AppError("PAYLOAD_TOO_LARGE");
  if (typeof status === "number" && status >= 400 && status < 500) {
    return new AppError("INVALID_REQUEST");
  }
  return null;
};

/**
 * Único punto que convierte errores en respuestas. Express reconoce este tipo
 * de middleware por sus cuatro parámetros, así que no se puede quitar ninguno.
 */
export const errorHandler: ErrorRequestHandler = (error, _req, res, next) => {
  if (res.headersSent) {
    next(error);
    return;
  }

  if (error instanceof ZodError) {
    const messages = new Set(error.issues.map((issue) => issue.message));
    res
      .status(400)
      .json({ error: [...messages].join(". "), code: "VALIDATION_ERROR" });
    return;
  }

  const known = toAppError(error);
  if (known) {
    res.status(known.status).json({ error: known.message, code: known.code });
    return;
  }

  console.error(error);
  res
    .status(500)
    .json({ error: "Error interno del servidor", code: "INTERNAL_ERROR" });
};

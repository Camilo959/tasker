import { AppError } from "../errors/app-error";

export const MIN_PASSWORD_LENGTH = 12;
// bcrypt ignora todo lo que pase de 72 bytes
const MAX_PASSWORD_BYTES = 72;

/** Comprueba que una contraseña nueva cumpla las reglas. */
export function assertValidPassword(value: unknown): asserts value is string {
  if (typeof value !== "string" || value.length < MIN_PASSWORD_LENGTH) {
    throw new AppError("PASSWORD_TOO_SHORT", { min: MIN_PASSWORD_LENGTH });
  }
  if (Buffer.byteLength(value) > MAX_PASSWORD_BYTES) {
    throw new AppError("PASSWORD_TOO_LONG", { max: MAX_PASSWORD_BYTES });
  }
}

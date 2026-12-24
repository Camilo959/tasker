export const MIN_PASSWORD_LENGTH = 12;
// bcrypt ignora todo lo que pase de 72 bytes
const MAX_PASSWORD_BYTES = 72;

export class InvalidPasswordError extends Error {}

/** Comprueba que una contraseña nueva cumpla las reglas. */
export function assertValidPassword(value: unknown): asserts value is string {
  if (typeof value !== "string" || value.length < MIN_PASSWORD_LENGTH) {
    throw new InvalidPasswordError(
      `La contraseña debe tener al menos ${MIN_PASSWORD_LENGTH} caracteres`
    );
  }
  if (Buffer.byteLength(value) > MAX_PASSWORD_BYTES) {
    throw new InvalidPasswordError(
      `La contraseña no puede superar ${MAX_PASSWORD_BYTES} bytes`
    );
  }
}

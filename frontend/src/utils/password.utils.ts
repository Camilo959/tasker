// Mismas reglas que backend/src/utils/password.util.ts
const MIN_PASSWORD_LENGTH = 12;
const MAX_PASSWORD_BYTES = 72;

export const PASSWORD_HELPER_TEXT = `Minimum ${MIN_PASSWORD_LENGTH} characters`;

/** Devuelve el problema de una contraseña nueva, o "" si es válida. */
export const validateNewPassword = (
  password: string,
  confirmation = password
): string => {
  if (password.length < MIN_PASSWORD_LENGTH) {
    return `Password must be at least ${MIN_PASSWORD_LENGTH} characters`;
  }
  if (new TextEncoder().encode(password).length > MAX_PASSWORD_BYTES) {
    return "Password is too long";
  }
  return password === confirmation ? "" : "Passwords do not match";
};

import { z } from "zod";
import { Role } from "../../generated/prisma";
import { body, requiredText } from "./common.schema";

// Comprobación básica: admite dominios internos, como admin@localhost
const EMAIL = /^[^\s@]+@[^\s@]+$/;

const email = requiredText("El email")
  .max(254, { error: "El email no puede superar 254 caracteres" })
  .regex(EMAIL, { error: "El email no es válido" });

const role = z.enum(Role, { error: "El rol debe ser ADMIN o EMPLOYEE" });

// Aquí solo se comprueba que sea un texto. Las reglas de longitud están en
// password.util, que también usa el seed.
const password = z.string({ error: "La contraseña es obligatoria" });

export const createUserSchema = body({
  name: requiredText("El nombre"),
  email,
  password,
  role,
});

export const updateUserSchema = body({
  name: requiredText("El nombre").optional(),
  email: email.optional(),
  role: role.optional(),
  isActive: z
    .boolean({ error: "isActive debe ser verdadero o falso" })
    .optional(),
});

export const resetPasswordSchema = body({ password });

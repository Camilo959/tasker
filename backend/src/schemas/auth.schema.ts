import { z } from "zod";
import { body, text } from "./common.schema";

const credential = z
  .string({ error: "Email y contraseña requeridos" })
  .min(1, { error: "Email y contraseña requeridos" });

export const loginSchema = body({
  email: credential.pipe(text("El email")),
  password: credential,
});

const password = z
  .string({ error: "Contraseña actual y nueva requeridas" })
  .min(1, { error: "Contraseña actual y nueva requeridas" });

export const changePasswordSchema = body({
  currentPassword: password,
  newPassword: password,
});

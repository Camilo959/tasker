import { body, requiredText } from "./common.schema";

export const departmentSchema = body({
  name: requiredText("El nombre").max(255, {
    error: "El nombre no puede superar 255 caracteres",
  }),
});

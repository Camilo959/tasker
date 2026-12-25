import { z } from "zod";
import { isStorableDate, parseDateOnly } from "../utils/date.util";

// Máximo de INTEGER en PostgreSQL
const MAX_ID = 2_147_483_647;

/** Objeto JSON. Los campos que no estén definidos se descartan. */
export const body = <T extends z.ZodRawShape>(shape: T) =>
  z.object(shape, { error: "El cuerpo de la petición debe ser un objeto JSON" });

/** PostgreSQL no admite el carácter nulo en los textos. */
export const text = (label: string) =>
  z
    .string({ error: `${label} debe ser un texto` })
    .refine((value) => !value.includes("\0"), {
      error: `${label} contiene caracteres no válidos`,
    });

export const requiredText = (label: string) =>
  z
    .string({
      error: ({ input }) =>
        input === undefined
          ? `${label} es obligatorio`
          : `${label} debe ser un texto`,
    })
    .trim()
    .min(1, { error: `${label} es obligatorio` })
    .refine((value) => !value.includes("\0"), {
      error: `${label} contiene caracteres no válidos`,
    });

/** Identificador en un cuerpo JSON. */
export const id = (label: string) => {
  const error = `${label} debe ser un identificador válido`;
  return z.int({ error }).min(1, { error }).max(MAX_ID, { error });
};

/** Identificador en la ruta o en la query, donde siempre llega como texto. */
export const idFromText = (label: string) =>
  z
    .string({ error: `${label} debe ser un identificador válido` })
    .regex(/^\d+$/, { error: `${label} debe ser un identificador válido` })
    .transform(Number)
    .pipe(id(label));

export const idParams = z.object({ id: idFromText("id") });

/** Día de calendario YYYY-MM-DD, convertido a medianoche UTC. */
export const dateOnly = (label: string) =>
  z.unknown().transform((value, ctx) => {
    try {
      return parseDateOnly(value, label);
    } catch (error) {
      ctx.addIssue({ code: "custom", message: (error as Error).message });
      return z.NEVER;
    }
  });

/** Instante ISO 8601, con o sin hora. */
export const instant = (label: string) => {
  const error = `${label} debe ser una fecha ISO 8601 válida`;
  return z
    .union([z.iso.date(), z.iso.datetime({ offset: true })], { error })
    .transform((value) => new Date(value))
    .refine(isStorableDate, { error });
};

/** En la query, un parámetro vacío equivale a no enviarlo. */
export const optionalQuery = <T extends z.ZodType>(schema: T) =>
  z.preprocess(
    (value) => (value === "" ? undefined : value),
    schema.optional()
  );

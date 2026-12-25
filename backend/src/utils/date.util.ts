/**
 * Las fechas de trabajo son días de calendario sin hora. Se guardan como
 * medianoche UTC y siempre se comparan en UTC, sin depender de la zona horaria
 * del servidor.
 */

const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/;

/** PostgreSQL no admite el año 0. */
export const isStorableDate = (date: Date): boolean =>
  date.getUTCFullYear() >= 1;

export class InvalidDateError extends Error {}

export interface DateFilter {
  gte?: Date;
  lt?: Date;
}

/** Convierte "YYYY-MM-DD" en la medianoche UTC de ese día. */
export const parseDateOnly = (value: unknown, field: string): Date => {
  if (typeof value === "string" && DATE_ONLY.test(value)) {
    const date = new Date(`${value}T00:00:00.000Z`);
    // Descarta días inexistentes, como 2026-02-30.
    const exists =
      !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
    if (exists && isStorableDate(date)) {
      return date;
    }
  }
  throw new InvalidDateError(
    `${field} debe ser una fecha válida con formato YYYY-MM-DD`
  );
};

export const startOfUtcDay = (date: Date): Date =>
  new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate())
  );

export const addUtcDays = (date: Date, days: number): Date => {
  const result = new Date(date);
  result.setUTCDate(result.getUTCDate() + days);
  return result;
};

/** Filtro que incluye los días de inicio y fin completos. Ambos son opcionales. */
export const buildDateFilter = (
  startDate?: Date,
  endDate?: Date
): DateFilter | undefined => {
  if (!startDate && !endDate) return undefined;
  return {
    ...(startDate && { gte: startOfUtcDay(startDate) }),
    ...(endDate && { lt: addUtcDays(startOfUtcDay(endDate), 1) }),
  };
};

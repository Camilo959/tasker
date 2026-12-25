import { z } from "zod";
import { dateOnly, idFromText, optionalQuery } from "./common.schema";

const isOrdered = (range: { startDate?: Date; endDate?: Date }) =>
  !range.startDate || !range.endDate || range.startDate <= range.endDate;

const orderError = { error: "startDate no puede ser posterior a endDate" };

export const optionalDateRangeSchema = z
  .object({
    startDate: optionalQuery(dateOnly("startDate")),
    endDate: optionalQuery(dateOnly("endDate")),
  })
  .refine(isOrdered, orderError);

export const dateRangeSchema = z
  .object({ startDate: dateOnly("startDate"), endDate: dateOnly("endDate") })
  .refine(isOrdered, orderError);

export const userIdParams = z.object({ userId: idFromText("userId") });

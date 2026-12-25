import { describe, expect, it } from "vitest";
import {
  buildDateFilter,
  InvalidDateError,
  parseDateOnly,
} from "../src/utils/date.util";

const day = (value: string) => parseDateOnly(value, "date");

describe("parseDateOnly", () => {
  it("devuelve la medianoche UTC aunque el servidor esté en otra zona", () => {
    expect(new Date().getTimezoneOffset()).toBe(300);
    expect(day("2026-03-10").toISOString()).toBe("2026-03-10T00:00:00.000Z");
  });

  it.each(["2026-02-30", "2026-13-01", "0000-01-01", "10/03/2026", "", undefined, 20260310])(
    "rechaza %s",
    (value) => {
      expect(() => parseDateOnly(value, "date")).toThrow(InvalidDateError);
    }
  );
});

describe("buildDateFilter", () => {
  it("incluye completo el último día", () => {
    expect(buildDateFilter(day("2026-03-01"), day("2026-03-31"))).toEqual({
      gte: day("2026-03-01"),
      lt: day("2026-04-01"),
    });
  });

  it("acepta solo uno de los límites", () => {
    expect(buildDateFilter(day("2026-03-01"))).toEqual({
      gte: day("2026-03-01"),
    });
    expect(buildDateFilter(undefined, day("2026-03-01"))).toEqual({
      lt: day("2026-03-02"),
    });
  });

  it("no filtra cuando no hay fechas", () => {
    expect(buildDateFilter()).toBeUndefined();
  });
});

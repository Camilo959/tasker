import { afterEach, describe, expect, it, vi } from "vitest";
import { formatDateOnly, getLocalToday } from "./date.utils";

afterEach(() => vi.useRealTimers());

// vitest.config.ts fija la zona horaria en America/Bogota (UTC-5).
describe("fechas de trabajo", () => {
  it("muestra el mismo día que se registró", () => {
    expect(new Date().getTimezoneOffset()).toBe(300);
    expect(formatDateOnly("2026-03-10T00:00:00.000Z")).toBe("3/10/2026");
  });

  it("usa el día local aunque en UTC ya sea mañana", () => {
    vi.useFakeTimers({ now: new Date("2026-03-11T01:30:00.000Z") });
    expect(getLocalToday()).toBe("2026-03-10");
  });
});

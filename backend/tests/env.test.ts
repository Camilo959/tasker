import { afterEach, describe, expect, it, vi } from "vitest";
import { loadEnv } from "../src/config/env.config";

const base = {
  DATABASE_URL: "postgresql://localhost/tasker",
  JWT_SECRET: "x".repeat(32),
};

afterEach(() => vi.restoreAllMocks());

describe("loadEnv", () => {
  it("aplica los valores por defecto", () => {
    expect(loadEnv(base)).toMatchObject({
      nodeEnv: "development",
      port: 3000,
      frontendUrl: "http://localhost:5173",
      trustProxy: 0,
    });
  });

  it.each(["JWT_SECRET", "DATABASE_URL"])("falla si falta %s", (name) => {
    expect(() => loadEnv({ ...base, [name]: " " })).toThrow(name);
  });

  it("rechaza un secreto corto en producción", () => {
    expect(() =>
      loadEnv({ ...base, JWT_SECRET: "supersecret", NODE_ENV: "production" })
    ).toThrow("JWT_SECRET");
  });

  it("solo avisa de un secreto corto en desarrollo", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    expect(loadEnv({ ...base, JWT_SECRET: "supersecret" }).jwtSecret).toBe(
      "supersecret"
    );
    expect(warn).toHaveBeenCalledOnce();
  });

  it("rechaza números inválidos", () => {
    expect(() => loadEnv({ ...base, PORT: "abc" })).toThrow("PORT");
  });
});

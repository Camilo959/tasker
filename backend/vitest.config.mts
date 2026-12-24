import { defineConfig } from "vitest/config";

// Zona al oeste de UTC, donde un error de conversión cambia el día.
process.env.TZ = "America/Bogota";

export default defineConfig({
  test: {
    include: ["tests/**/*.test.ts"],
    // Valores ficticios: las pruebas no se conectan a ninguna base de datos.
    env: {
      NODE_ENV: "test",
      DATABASE_URL: "postgresql://test:test@localhost:1/test",
      JWT_SECRET: "secreto-solo-para-pruebas-0123456789",
    },
  },
});

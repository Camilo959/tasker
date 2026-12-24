import { defineConfig } from 'vitest/config'

// Zona al oeste de UTC, donde un error de conversión cambia el día.
process.env.TZ = 'America/Bogota'

export default defineConfig({
  test: {
    include: ['src/**/*.test.ts'],
  },
})

# Dependencias

## Paquetes incorporados al backend

| Paquete | Tipo | Uso |
| --- | --- | --- |
| `express-rate-limit` | Producción | Límite de intentos de login |
| `zod` | Producción | [Validación de los datos de entrada](../fase-4/validacion-y-errores.md) |
| `vitest` | Desarrollo | Pruebas |
| `tsx` | Desarrollo | Ejecución del seed en TypeScript |

Ninguno requiere cuentas ni servicios externos.

## Prisma

`prisma`, `@prisma/client` y `@prisma/adapter-pg` deben tener la misma versión. Si difieren, `prisma generate` puede fallar. El cliente se genera en `backend/generated/`, que no está en el repositorio, así que hay que ejecutar `npm run db:generate` después de instalar o actualizar.

## Avisos abiertos de `npm audit`

Estado a 24 de diciembre de 2026:

| Carpeta | Paquete | Situación |
| --- | --- | --- |
| Backend | `effect` y `mysql2`, a través de `prisma` | La solución que propone npm exige pasar a Prisma 8. Llegan con la CLI de Prisma; la aplicación usa PostgreSQL mediante `@prisma/adapter-pg`. |
| Frontend | `xlsx` | No hay versión corregida en npm. La aplicación solo genera archivos y no lee los de terceros. |

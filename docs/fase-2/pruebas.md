# Pruebas

Ambas carpetas usan Vitest. Desde `backend/` o `frontend/`:

```bash
npm test
```

| Archivo | Qué comprueba |
| --- | --- |
| `backend/tests/env.test.ts` | Validación de variables de entorno |
| `backend/tests/auth.test.ts` | Acceso, usuarios inactivos, rol vigente y límite de login |
| `backend/tests/date.test.ts` | Conversión de fechas y filtros |
| `backend/tests/hours.test.ts` | Atribución de horas, límite diario y fecha de inicio |
| `frontend/src/utils/date.utils.test.ts` | Presentación de fechas y día actual |

- Se ejecutan con la zona horaria `America/Bogota` (UTC-5), donde un error de conversión cambia el día.
- No necesitan PostgreSQL ni un archivo `.env`: el cliente de Prisma está simulado. En consecuencia, no comprueban las consultas SQL.
- Las del backend necesitan el cliente generado con `npm run db:generate`.

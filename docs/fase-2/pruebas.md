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
| `backend/tests/password.test.ts` | Cambio y restablecimiento de contraseñas, y cierre de sesiones |
| `backend/tests/tasks.test.ts` | Reasignación y eliminación de tareas |
| `backend/tests/last-admin.test.ts` | Protección del último administrador activo |
| `backend/tests/validation.test.ts` | Datos de entrada no válidos y respuestas de error |
| `frontend/src/utils/date.utils.test.ts` | Presentación de fechas y día actual |
| `frontend/src/utils/password.utils.test.ts` | Reglas de contraseñas nuevas |

- Se ejecutan con la zona horaria `America/Bogota` (UTC-5), donde un error de conversión cambia el día.
- No necesitan PostgreSQL ni un archivo `.env`: el cliente de Prisma está simulado. En consecuencia, no comprueban las consultas SQL.
- Las del backend necesitan el cliente generado con `npm run db:generate`.

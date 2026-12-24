# Atribución de horas

Las horas pertenecen a quien las registró (`TimeEntry.userId`), aunque la tarea esté asignada a otra persona. Los cálculos están en `backend/src/services/reports.service.ts`.

Ejemplo: Ana tiene una tarea asignada y registra 8 h. Un administrador registra 3 h en esa misma tarea. El reporte de Ana muestra 8 h y el del administrador, 3 h.

## Qué suma cada reporte

| Endpoint | Horas incluidas |
| --- | --- |
| `GET /reports/user/:userId` y `/reports/my-summary` | Las registradas por el usuario |
| `GET /reports/general` | Las registradas por cada usuario con rol `EMPLOYEE` |
| `GET /reports/departments` | Todas las de las tareas del departamento |
| `GET /reports/date-range` | Todas para `ADMIN`; las propias para `EMPLOYEE` |
| `GET /reports/summary` | Todas las de los últimos 30 días; el promedio por empleado solo usa las de `EMPLOYEE` |

Las horas de los administradores no aparecen en el reporte general, pero sí en el de departamentos y en el total del resumen. Por eso esos totales pueden diferir.

## Reporte por usuario

- `totalTasks` y los contadores por estado se refieren a las tareas asignadas.
- `taskDetails` contiene las tareas asignadas y las ajenas en las que el usuario registró horas. Su suma coincide con `totalHours`, salvo redondeo.
- `averageHoursPerTask` divide las horas registradas en tareas asignadas entre `totalTasks`.

## Límite diario

Un usuario puede registrar hasta 12 h por día, sumando todas sus tareas. Cada registro debe ser mayor que 0. Si no se cumple, la API responde `400`.

# Fechas

La aplicación maneja dos tipos de fecha:

| Tipo | Campos | Zona horaria |
| --- | --- | --- |
| Día de calendario | `TimeEntry.date` y filtros de reportes | Siempre UTC |
| Instante | `createdAt`, `updatedAt`, `Task.startDate` | Se muestra en la del navegador |

## Días de calendario

El día en que se trabajó no tiene hora. La API lo recibe como `YYYY-MM-DD` y lo guarda como medianoche UTC: `2026-03-10` pasa a ser `2026-03-10T00:00:00.000Z`. Todas las comparaciones se hacen en UTC, así que el resultado no depende de la zona del servidor.

- **Backend** (`src/utils/date.util.ts`): `parseDateOnly` valida y convierte; `buildDateFilter` crea los filtros de consulta.
- **Frontend** (`src/utils/date.utils.ts`): `formatDateOnly` muestra el día guardado; `getLocalToday` devuelve el día actual del usuario, que es el valor inicial del formulario de horas.

No se debe usar `toLocaleDateString()` sin zona horaria para un día de calendario: al oeste de UTC mostraría el día anterior.

## Filtros de reportes

`startDate` y `endDate` incluyen ambos días completos.

- En los reportes general, por departamentos y por usuario son opcionales. Con solo una, el rango queda abierto por el otro extremo.
- En `/reports/date-range` son obligatorias.
- Un formato distinto, un día inexistente o un inicio posterior al fin devuelven `400`.

## Inicio de una tarea

`Task.startDate` se asigna la primera vez que la tarea se guarda con un estado distinto de `PENDING`, y los cambios de estado posteriores no la modifican. Una tarea que ya estaba en curso sin fecha la recibe la próxima vez que se guarde.

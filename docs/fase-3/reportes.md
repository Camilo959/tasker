# Pantallas de reportes

La página **Reports** tiene dos pestañas para `GET /reports/user/:userId` y `GET /reports/date-range`:

| Pestaña | `ADMIN` | `EMPLOYEE` | Fechas |
| --- | --- | --- | --- |
| **By User** / **My Report** | Elige cualquier usuario, también los inactivos | Solo su propio reporte | Opcionales |
| **Date Range** | Horas de todos los usuarios | Solo sus propias horas | Ambas obligatorias |

Ambas se exportan a Excel. Los permisos los aplica la API, no solo la interfaz.

El cálculo de cada reporte está en [Atribución de horas](../fase-2/atribucion-de-horas.md).

## Archivos

En `frontend/src/pages/reports/`:

| Archivo | Responsabilidad |
| --- | --- |
| `UserReportTab.tsx` | Reporte por usuario |
| `DateRangeReportTab.tsx` | Reporte por fechas |
| `ReportFilters.tsx` | Filtros de fechas |
| `ReportResult.tsx` | Tarjetas, tabla y botón de exportar |

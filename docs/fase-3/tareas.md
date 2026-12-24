# Tareas

## Reasignación

`PATCH /tasks/:id` admite `assignedToId` y `departmentId`. En la interfaz se cambian desde **Edit Task**.

- Solo los puede cambiar un `ADMIN`. La API ignora estos campos si los envía un `EMPLOYEE`.
- El nuevo responsable debe existir y estar activo. La misma regla se aplica al crear tareas.
- `departmentId: null` deja la tarea sin departamento.
- Si un dato no es válido, responde `400`.
- Una tarea cuyo responsable está inactivo se puede seguir editando.

Las horas registradas no cambian de dueño: siguen contando para quien las registró (ver [Atribución de horas](../fase-2/atribucion-de-horas.md)). En cambio, el reporte por departamento usa el departamento actual de la tarea, así que al cambiarlo se mueven también sus horas anteriores.

El responsable anterior deja de ver la tarea.

## Eliminación

Una tarea con horas registradas no se puede eliminar: la API responde `409`. Para eliminarla hay que borrar antes sus registros de tiempo.

La regla está en la base de datos: las claves foráneas de `TimeEntry` usan `ON DELETE RESTRICT`. Tampoco permite borrar directamente un usuario con horas registradas; para retirarlo, se desactiva.

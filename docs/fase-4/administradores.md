# Administradores activos

Siempre debe quedar al menos un usuario `ADMIN` activo. `PATCH /users/:id` responde `409` con el código `LAST_ADMIN` si el cambio desactiva al único que queda o le quita el rol.

- Si hay más administradores activos, cualquiera puede desactivarse o quitarse el rol a sí mismo.
- Los administradores inactivos no cuentan.
- Para retirar al único administrador, primero hay que crear o activar a otro.

## Peticiones simultáneas

La comprobación y el cambio se hacen en una misma transacción, que bloquea con `SELECT … FOR UPDATE` las filas de los administradores activos. Si dos peticiones intentan retirar a la vez a los dos últimos, la segunda espera a la primera, vuelve a contar y recibe `409`.

La regla está en `backend/src/services/users.service.ts`. No protege frente a cambios hechos directamente en la base de datos.

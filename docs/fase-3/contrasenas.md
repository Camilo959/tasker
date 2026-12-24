# Contraseñas

## Reglas

Una contraseña nueva debe tener al menos 12 caracteres y como máximo 72 bytes, el límite de bcrypt. Se aplican al crear usuarios, cambiar o restablecer una contraseña y ejecutar el seed. Las contraseñas existentes más cortas siguen funcionando.

## Operaciones

| Acción | Endpoint | Quién | Pantalla |
| --- | --- | --- | --- |
| Cambiar la propia | `PATCH /auth/password` | Cualquier usuario | **Settings** |
| Restablecer la de otro | `PATCH /users/:id/password` | `ADMIN` | **Users → Edit → Reset password** |

- Para cambiar la propia hay que enviar `currentPassword` y `newPassword`. Si la actual no coincide, responde `400`.
- Admite 10 intentos fallidos por usuario cada 15 minutos. Después responde `429`.
- Un administrador no puede restablecer la suya: debe cambiarla indicando la actual.

No hay recuperación por email. Si alguien olvida su contraseña, un administrador la restablece y se la comunica.

Si el único administrador la olvida, se puede crear otro con el [seed](../fase-1/administrador-inicial.md), usando un email distinto.

## Cierre de sesiones

Cada usuario tiene un número de versión, `User.tokenVersion`, que se incluye en el JWT. Cambiar o restablecer la contraseña lo incrementa, y `authMiddleware` responde `401` a los tokens con otra versión.

Quien cambia su propia contraseña recibe un token nuevo y sigue conectado; sus demás sesiones se cierran.

Los tokens emitidos antes de incorporar `tokenVersion` no son válidos: hay que volver a iniciar sesión tras desplegar esta versión.

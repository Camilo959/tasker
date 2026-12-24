# Autenticación y acceso

## Alta de usuarios

No existe registro público. Los usuarios se crean con `POST /users`, que exige un token de un usuario `ADMIN`. El primer administrador se crea con el [seed](administrador-inicial.md).

## Inicio de sesión

`POST /auth/login` devuelve un JWT firmado con HS256 que caduca en 1 hora.

- Si el email no existe, el usuario está inactivo o la contraseña no coincide, responde siempre `401` con `Credenciales incorrectas`.
- Admite 10 intentos fallidos por IP cada 15 minutos. Después responde `429`. Los inicios de sesión correctos no cuentan.

El contador vive en la memoria del proceso: se reinicia con el servidor y no se comparte entre instancias. Para ejecutar varias instancias hay que configurar un almacén compartido en `rate-limit.middleware.ts`.

## Verificación de cada petición

`authMiddleware` sigue estos pasos:

1. Lee la cabecera `Authorization: Bearer <token>`.
2. Verifica la firma y la caducidad del token.
3. Busca al usuario en la base de datos y comprueba que esté activo.
4. Comprueba que el token sea posterior al último [cambio de contraseña](../fase-3/contrasenas.md#cierre-de-sesiones).
5. Guarda en `req.user` el identificador y el rol actual.

El token solo identifica al usuario; el rol y el estado salen de la base de datos. Por eso, desactivar a alguien o cambiar su rol se aplica en su siguiente petición, a cambio de una consulta por clave primaria en cada una.

## Archivos

| Archivo | Responsabilidad |
| --- | --- |
| `backend/src/middlewares/auth.middleware.ts` | Verificación de cada petición |
| `backend/src/middlewares/rate-limit.middleware.ts` | Límite de intentos de login |
| `backend/src/services/auth.service.ts` | Login y consulta de usuarios activos |
| `backend/tests/auth.test.ts` | Pruebas |

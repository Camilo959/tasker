# Migración

`20261224210000_token_version_and_protect_hours` añade `User.tokenVersion` y cambia las claves foráneas de `TimeEntry` a `ON DELETE RESTRICT`. No modifica ni borra datos existentes.

El código de esta fase no funciona sin ella, así que hay que aplicarla antes de arrancar el backend. Desde `backend/`:

| Base | Comandos |
| --- | --- |
| Local | `npm run db:deploy` y `npm run db:generate` |
| Neon | `npm run db:deploy:prod` |

Después, todos los usuarios deben volver a iniciar sesión.

# Administrador inicial

El seed crea el primer usuario `ADMIN`, necesario para dar de alta al resto.

## Uso

1. Define en `backend/.env`:

   | Variable | Descripción |
   | --- | --- |
   | `ADMIN_EMAIL` | Email de acceso |
   | `ADMIN_PASSWORD` | Contraseña, mínimo 12 caracteres |
   | `ADMIN_NAME` | Nombre (opcional, `Administrador` por defecto) |

2. Desde `backend/`, aplica las migraciones y ejecuta el seed:

   ```bash
   npm run db:deploy
   npm run db:seed
   ```

3. Elimina `ADMIN_PASSWORD` del archivo `.env`.

En un servidor sin dependencias de desarrollo, el equivalente tras `npm run build` es `node dist/scripts/seed.js`.

## Comportamiento

- Se puede ejecutar varias veces: si el email ya existe, no modifica al usuario, ni su contraseña ni su rol.
- Termina con código de salida 1 si falta una variable o la contraseña es corta.

El código está en `backend/src/scripts/seed.ts`.

# Base de datos en Neon

El desarrollo usa un PostgreSQL local y la versión desplegada, uno en Neon. El código es el mismo; solo cambian las variables de entorno.

## Conexiones

| Variable | Conexión de Neon | La usa |
| --- | --- | --- |
| `DATABASE_URL` | Con pooling (el host contiene `-pooler`) | La aplicación y el seed |
| `DIRECT_URL` | Directa (el mismo host sin `-pooler`) | Los comandos de Prisma, como las migraciones |

Ambas se copian desde el botón **Connect** de la consola de Neon, activando o desactivando *Connection pooling*. Conviene usar `sslmode=verify-full`, que cifra la conexión y verifica el certificado del servidor.

Si `DIRECT_URL` está vacía, Prisma usa `DATABASE_URL`. Es lo adecuado en local, donde no hay pooler.

## Archivos

| Archivo | Contenido | En git |
| --- | --- | --- |
| `backend/.env` | Base local | No |
| `backend/.env.production` | Base de Neon | No |
| `backend/.env.example` | Plantilla sin valores reales | Sí |

`.env.production` lleva al menos `DATABASE_URL`, `DIRECT_URL` y `JWT_SECRET`. Las variables que falten se toman de `.env`, por lo que conviene definir siempre las tres. Cada variable debe aparecer una sola vez por archivo: si se repite, se usa la última.

## Comandos

Desde `backend/`:

| Comando | Base | Acción |
| --- | --- | --- |
| `npm run db:migrate` | Local | Crea y aplica migraciones |
| `npm run db:deploy:prod` | Neon | Aplica las migraciones pendientes |
| `npm run db:seed:prod` | Neon | Crea el [administrador inicial](../fase-1/administrador-inicial.md) |

`npm run db:migrate` puede pedir que se borren los datos para reconstruir el esquema. No debe ejecutarse con `.env` apuntando a Neon.

## Despliegue

El servicio donde se aloje el backend necesita `DATABASE_URL`, `JWT_SECRET`, `FRONTEND_URL` y `NODE_ENV=production` en su configuración, y `DIRECT_URL` si también aplica las migraciones. El archivo `.env.production` no se sube al servidor.

El plan gratuito suspende la base tras 5 minutos sin uso. La primera consulta posterior tarda algo más mientras se reactiva.

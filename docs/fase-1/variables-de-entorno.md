# Variables de entorno

## Backend

Copia `backend/.env.example` como `backend/.env`. `src/config/env.config.ts` lee y valida las variables al arrancar; si alguna no es válida, el servidor no inicia. El resto del código usa el objeto `env`, no `process.env`. La excepción son las variables `ADMIN_*`, que solo lee el seed.

| Variable | Obligatoria | Valor por defecto | Uso |
| --- | --- | --- | --- |
| `DATABASE_URL` | Sí | | Conexión a PostgreSQL |
| `DIRECT_URL` | No | `DATABASE_URL` | Conexión directa para las migraciones ([detalle](../base-de-datos/neon.md)) |
| `JWT_SECRET` | Sí | | Firma de los tokens |
| `NODE_ENV` | No | `development` | Entorno |
| `PORT` | No | `3000` | Puerto HTTP |
| `FRONTEND_URL` | No | `http://localhost:5173` | Origen permitido por CORS |
| `TRUST_PROXY` | No | `0` | Proxies de confianza delante del servidor |

`JWT_SECRET` debe tener al menos 32 caracteres. Con uno más corto, el servidor avisa en desarrollo y no arranca con `NODE_ENV=production`. Para generar uno:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"
```

Cambiar el secreto invalida las sesiones abiertas.

`TRUST_PROXY` determina qué IP usa el límite de login. Detrás de un único proxy inverso debe valer `1`; con `0`, todos los clientes compartirían la IP del proxy. Sin proxy debe quedar en `0`, para que nadie pueda falsear su IP.

## Frontend

| Variable | Obligatoria | Uso |
| --- | --- | --- |
| `VITE_API_URL` | Sí | URL base del backend |

- En desarrollo, `frontend/.env.development` la define como `http://localhost:3000`. Un archivo `.env.development.local` permite cambiarla sin afectar al repositorio.
- Para producción se define en el entorno o en `.env.production.local`. `npm run build` falla si no está.

Vite incluye las variables `VITE_*` en el código que recibe el navegador, así que no deben contener secretos.

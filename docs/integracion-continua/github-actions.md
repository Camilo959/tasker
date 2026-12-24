# Integración continua

GitHub Actions comprueba el código en cada pull request y en cada cambio que llega a `main`. La configuración está en `.github/workflows/ci.yml`.

## Comprobaciones

Backend y frontend se comprueban en dos trabajos independientes y simultáneos:

| Trabajo | Pasos |
| --- | --- |
| `Backend` | Instalación, cliente de Prisma, tipos, tests y build |
| `Frontend` | Instalación, lint, tests y build, que incluye los tipos |

- Usa Node.js 26 e instala con `npm ci`, que respeta las versiones exactas de `package-lock.json`.
- No necesita secretos ni base de datos. `VITE_API_URL` lleva un valor ficticio porque ese build no se despliega.
- No comprueba las migraciones, las consultas SQL ni las pantallas.
- No despliega nada.

Si se envían nuevos commits a un pull request, se cancela la ejecución anterior.

## Ejecutarlo en local

En `backend/`:

```bash
npm ci
npm run db:generate
npm run typecheck
npm test
npm run build
```

En `frontend/`, con `VITE_API_URL` definida (ver [Variables de entorno](../fase-1/variables-de-entorno.md)):

```bash
npm ci
npm run lint
npm test
npm run build
```

## Exigir que pase antes de integrar

Por sí solo, el CI informa del resultado, pero no impide integrar. Para exigirlo, en GitHub: **Settings → Rules → Rulesets**, crear una regla para `main` con **Require status checks to pass** y seleccionar `Backend` y `Frontend`.

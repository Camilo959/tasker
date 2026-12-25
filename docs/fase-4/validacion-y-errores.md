# Validación y errores de la API

## Respuestas de error

Todos los errores tienen el mismo formato:

```json
{ "error": "Usuario no encontrado", "code": "USER_NOT_FOUND" }
```

`error` es el texto que se muestra al usuario. `code` identifica el caso y no cambia aunque cambie el texto.

| Estado | Cuándo |
| --- | --- |
| `400` | Los datos no son válidos o incumplen una regla |
| `401` | Falta la sesión, ha caducado o las credenciales son incorrectas |
| `403` | El rol o el usuario no tienen permiso |
| `404` | El registro o la ruta no existen |
| `409` | El estado actual impide la operación: [último administrador](administradores.md) o [tarea con horas](../fase-3/tareas.md#eliminación) |
| `413` | El cuerpo es demasiado grande |
| `429` | Demasiados intentos fallidos |
| `500` | Error inesperado. El detalle solo aparece en la consola del servidor |

## Validación de los datos

Los esquemas de Zod de `backend/src/schemas/` comprueban el cuerpo, los identificadores de la ruta y los filtros antes de llamar al servicio. Si algo falla, la API responde `400` con el código `VALIDATION_ERROR` y todos los problemas en `error`, separados por puntos.

- Los campos desconocidos se descartan. También los que un `EMPLOYEE` no puede cambiar en una tarea.
- Los nombres, los títulos y los emails se guardan sin espacios al principio ni al final, y no pueden quedar vacíos.
- En JSON, los identificadores y las horas se envían como números, no como textos.
- En los filtros, un parámetro vacío equivale a no enviarlo.

Las reglas que dependen de la base de datos, como un email repetido o el límite diario de horas, están en los servicios.

## Añadir un error

1. Añade el código, el estado y el mensaje al catálogo de `app-error.ts`.
2. Lánzalo desde el servicio con `throw new AppError("CODIGO")`.

Los controladores no capturan errores: Express los envía a `errorHandler`, que genera la respuesta.

## Archivos

En `backend/src/`:

| Archivo | Responsabilidad |
| --- | --- |
| `errors/app-error.ts` | Catálogo de errores |
| `middlewares/error.middleware.ts` | Conversión de errores en respuestas |
| `schemas/` | Validación de los datos de entrada |

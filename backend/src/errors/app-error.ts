/**
 * Errores que la API comunica al cliente. El código identifica cada caso y no
 * cambia; el mensaje es el texto que ve el usuario. {nombre} se sustituye por
 * el parámetro correspondiente.
 */
const ERRORS = {
  INVALID_JSON: [400, "El cuerpo de la petición no es un JSON válido"],
  INVALID_REQUEST: [400, "La petición no es válida"],
  PAYLOAD_TOO_LARGE: [413, "La petición es demasiado grande"],
  ROUTE_NOT_FOUND: [404, "Ruta no encontrada"],
  TOO_MANY_ATTEMPTS: [429, "Demasiados intentos. Inténtalo de nuevo más tarde."],

  // Dos peticiones simultáneas sobre los mismos datos
  ALREADY_EXISTS: [400, "Ya existe un registro con esos datos"],
  RECORD_NOT_FOUND: [404, "El registro ya no existe"],

  TOKEN_REQUIRED: [401, "Token requerido"],
  TOKEN_INVALID: [401, "Token inválido"],
  SESSION_EXPIRED: [401, "Sesión caducada"],
  USER_INACTIVE: [401, "Usuario no encontrado o inactivo"],
  INVALID_CREDENTIALS: [401, "Credenciales incorrectas"],
  FORBIDDEN: [403, "Acceso denegado"],
  ADMIN_ONLY: [403, "Acceso denegado: solo ADMIN"],
  EMPLOYEE_ONLY: [403, "Acceso denegado: solo EMPLOYEE"],

  USER_NOT_FOUND: [404, "Usuario no encontrado"],
  EMAIL_IN_USE: [400, "El email ya está en uso"],
  LAST_ADMIN: [409, "Debe quedar al menos un administrador activo"],
  // 400 y no 401: la sesión sigue siendo válida
  WRONG_CURRENT_PASSWORD: [400, "La contraseña actual no es correcta"],
  PASSWORD_TOO_SHORT: [400, "La contraseña debe tener al menos {min} caracteres"],
  PASSWORD_TOO_LONG: [400, "La contraseña no puede superar {max} bytes"],
  PASSWORD_UNCHANGED: [400, "La contraseña nueva debe ser distinta de la actual"],
  OWN_PASSWORD_RESET: [400, "No puedes restablecer tu propia contraseña"],

  DEPARTMENT_NOT_FOUND: [404, "Departamento no encontrado"],
  DEPARTMENT_NAME_IN_USE: [400, "Nombre de departamento ya existe"],
  DEPARTMENT_HAS_TASKS: [
    400,
    "No se puede eliminar un departamento con tareas asociadas",
  ],

  TASK_NOT_FOUND: [404, "Tarea no encontrada"],
  TASK_VIEW_FORBIDDEN: [403, "No tienes permiso para ver esta tarea"],
  TASK_EDIT_FORBIDDEN: [403, "No tienes permiso para editar esta tarea"],
  TASK_FIELD_FORBIDDEN: [403, "No puedes editar el campo '{field}' como EMPLOYEE"],
  TASK_HAS_TIME_ENTRIES: [
    409,
    "No se puede eliminar una tarea con horas registradas",
  ],
  ASSIGNEE_NOT_FOUND: [400, "Usuario asignado no encontrado"],
  ASSIGNEE_INACTIVE: [400, "El usuario asignado está inactivo"],
  TASK_DEPARTMENT_NOT_FOUND: [400, "Departamento no encontrado"],

  TIME_ENTRY_NOT_FOUND: [404, "Registro de tiempo no encontrado"],
  TIME_ENTRY_VIEW_FORBIDDEN: [
    403,
    "Solo puedes ver los registros de tiempo de tus propias tareas",
  ],
  TIME_ENTRY_CREATE_FORBIDDEN: [
    403,
    "Solo puedes registrar tiempo en tus propias tareas",
  ],
  TIME_ENTRY_EDIT_FORBIDDEN: [
    403,
    "Solo puedes editar tus propios registros de tiempo",
  ],
  TIME_ENTRY_DELETE_FORBIDDEN: [
    403,
    "Solo puedes eliminar tus propios registros de tiempo",
  ],
  INVALID_HOURS: [400, "Las horas trabajadas deben ser mayor a 0"],
  DAILY_LIMIT_EXCEEDED: [
    400,
    "Límite diario excedido. Ya tienes {registered}h registradas. " +
      "Intentas agregar {requested}h. Máximo permitido: {max}h por día.",
  ],

  REPORT_FORBIDDEN: [403, "Solo puedes ver tu propio reporte"],
} as const satisfies Record<string, readonly [status: number, message: string]>;

export type ErrorCode = keyof typeof ERRORS;

export class AppError extends Error {
  readonly status: number;

  constructor(
    readonly code: ErrorCode,
    params: Record<string, string | number> = {}
  ) {
    const [status, message] = ERRORS[code];
    super(message.replace(/\{(\w+)\}/g, (_, name) => String(params[name])));
    this.status = status;
  }
}

import "dotenv/config";

const MIN_JWT_SECRET_LENGTH = 32;

export interface Env {
  nodeEnv: string;
  port: number;
  databaseUrl: string;
  jwtSecret: string;
  frontendUrl: string;
  /** Número de proxies de confianza delante del servidor (0 = ninguno). */
  trustProxy: number;
}

const required = (source: NodeJS.ProcessEnv, name: string): string => {
  const value = source[name]?.trim();
  if (!value) {
    throw new Error(`Falta la variable de entorno ${name}`);
  }
  return value;
};

const nonNegativeInt = (
  source: NodeJS.ProcessEnv,
  name: string,
  fallback: number
): number => {
  const raw = source[name]?.trim();
  if (!raw) return fallback;
  if (!/^\d+$/.test(raw)) {
    throw new Error(`${name} debe ser un número entero mayor o igual a 0`);
  }
  return Number(raw);
};

export const loadEnv = (source: NodeJS.ProcessEnv): Env => {
  const nodeEnv = source.NODE_ENV?.trim() || "development";
  const jwtSecret = required(source, "JWT_SECRET");

  if (jwtSecret.length < MIN_JWT_SECRET_LENGTH) {
    const message = `JWT_SECRET debe tener al menos ${MIN_JWT_SECRET_LENGTH} caracteres`;
    if (nodeEnv === "production") {
      throw new Error(message);
    }
    console.warn(`⚠️  ${message}. En producción el servidor no arrancará.`);
  }

  return {
    nodeEnv,
    port: nonNegativeInt(source, "PORT", 3000),
    databaseUrl: required(source, "DATABASE_URL"),
    jwtSecret,
    frontendUrl: source.FRONTEND_URL?.trim() || "http://localhost:5173",
    trustProxy: nonNegativeInt(source, "TRUST_PROXY", 0),
  };
};

export const env = loadEnv(process.env);

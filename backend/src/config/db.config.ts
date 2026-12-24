import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../../generated/prisma/client";
import { env } from "./env.config";

const adapter = new PrismaPg({ connectionString: env.databaseUrl });

export const prisma = new PrismaClient({
  adapter,
  log: env.nodeEnv === "development" ? ["query", "error", "warn"] : ["error"],
});

// Manejo de cierre graceful
process.on("beforeExit", async () => {
  await prisma.$disconnect();
});
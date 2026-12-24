import { prisma } from "../config/db.config";
import { hashPassword } from "../utils/hash.util";

const MIN_PASSWORD_LENGTH = 12;

/** Crea el administrador inicial. Si el email ya existe, no modifica nada. */
const seedAdmin = async () => {
  const email = process.env.ADMIN_EMAIL?.trim();
  const password = process.env.ADMIN_PASSWORD;
  const name = process.env.ADMIN_NAME?.trim() || "Administrador";

  if (!email || !password) {
    throw new Error("Define ADMIN_EMAIL y ADMIN_PASSWORD para ejecutar el seed");
  }
  if (password.length < MIN_PASSWORD_LENGTH) {
    throw new Error(
      `ADMIN_PASSWORD debe tener al menos ${MIN_PASSWORD_LENGTH} caracteres`
    );
  }

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    console.log("El usuario ya existe; no se realizaron cambios.");
    return;
  }

  await prisma.user.create({
    data: { name, email, password: await hashPassword(password), role: "ADMIN" },
  });
  console.log("✅ Administrador inicial creado.");
};

seedAdmin()
  .catch((error: unknown) => {
    console.error("❌", error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());

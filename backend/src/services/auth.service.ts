import type { User } from "../../generated/prisma";
import { prisma } from "../config/db.config";
import { comparePassword, hashPassword } from "../utils/hash.util";
import { generateToken } from "../utils/jwt.util";
import { assertValidPassword, InvalidPasswordError } from "../utils/password.util";

interface LoginDTO {
  email: string;
  password: string;
}

interface LoginResponse {
  token: string;
  user: {
    userId: number;
    name: string;
    email: string;
    role: string;
  };
}

export class AuthService {
  async login(data: LoginDTO): Promise<LoginResponse> {
    const { email, password } = data;

    // Buscar usuario
    const user = await prisma.user.findUnique({ where: { email } });

    if (!user || !user.isActive) {
      throw new Error("Credenciales incorrectas");
    }

    // Verificar contraseña
    const isPasswordValid = await comparePassword(password, user.password);

    if (!isPasswordValid) {
      throw new Error("Credenciales incorrectas");
    }

    return this.createSession(user);
  }

  /** Cambia la contraseña propia, cierra las demás sesiones y devuelve una nueva. */
  async changePassword(
    userId: number,
    currentPassword: string,
    newPassword: unknown
  ): Promise<LoginResponse> {
    const user = await prisma.user.findUnique({ where: { id: userId } });

    if (!user) {
      throw new Error("Usuario no encontrado");
    }
    if (!(await comparePassword(currentPassword, user.password))) {
      throw new InvalidPasswordError("La contraseña actual no es correcta");
    }
    assertValidPassword(newPassword);
    if (newPassword === currentPassword) {
      throw new InvalidPasswordError(
        "La contraseña nueva debe ser distinta de la actual"
      );
    }

    const updated = await prisma.user.update({
      where: { id: userId },
      data: {
        password: await hashPassword(newPassword),
        tokenVersion: { increment: 1 },
      },
    });

    return this.createSession(updated);
  }

  private createSession(user: User): LoginResponse {
    return {
      token: generateToken({
        userId: user.id,
        role: user.role,
        tokenVersion: user.tokenVersion,
      }),
      user: {
        userId: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    };
  }

  /** Devuelve el usuario solo si existe y está activo. */
  async getActiveUser(userId: number) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, role: true, isActive: true, tokenVersion: true },
    });

    return user?.isActive ? user : null;
  }

  async getProfile(userId: number) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        isActive: true,
        createdAt: true,
      },
    });

    if (!user) {
      throw new Error("Usuario no encontrado");
    }

    return user;
  }
}

export const authService = new AuthService();
import { prisma } from "../config/db.config";
import { comparePassword } from "../utils/hash.util";
import { generateToken } from "../utils/jwt.util";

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

    // Generar token
    const token = generateToken({
      userId: user.id,
      role: user.role,
    });

    return {
      token,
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
      select: { id: true, role: true, isActive: true },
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
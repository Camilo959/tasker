import jwt from "jsonwebtoken";
import { env } from "../config/env.config";

interface TokenPayload {
  userId: number;
  role: string;
  tokenVersion: number;
}

export const generateToken = (payload: TokenPayload): string => {
  return jwt.sign(
    payload,
    env.jwtSecret,
    { algorithm: "HS256", expiresIn: "1h" }
  );
};

export const verifyToken = (token: string): TokenPayload => {
  return jwt.verify(
    token,
    env.jwtSecret,
    { algorithms: ["HS256"] }
  ) as TokenPayload;
};
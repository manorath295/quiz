// src/services/auth.service.ts
import prisma from "@/config/prisma.js";
import { hashPassword, comparePassword } from "@/utils/password.js";
import { signAccessToken } from "@/utils/jwt.js";

type Role = "teacher" | "student";

export async function registerUser(
  email: string,
  password: string,
  role: Role = "teacher"
) {
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    const error = new Error("Email already in use");
    // @ts-ignore
    error.status = 409;
    throw error;
  }
  
  const passwordHash = await hashPassword(password);

  const user = await prisma.user.create({
    data: {
      email,
      passwordHash,
      role,
    },
  });

  const accessToken = signAccessToken({ userId: user.id, role: user.role as Role });

  return {
    user: {
      id: user.id,
      email: user.email,
      role: user.role,
    },
    accessToken,
  };
}

export async function loginUser(email: string, password: string) {
  const user = await prisma.user.findUnique({ where: { email } });

  const err = new Error("Invalid credentials");
  // @ts-ignore
  err.status = 401;

  if (!user) {
    throw err;
  }

  const valid = await comparePassword(password, user.passwordHash);
  if (!valid) {
    throw err;
  }

  const accessToken = signAccessToken({
    userId: user.id,
    role: user.role as Role,
  });

  return {
    user: {
      id: user.id,
      email: user.email,
      role: user.role,
    },
    accessToken,
  };
}

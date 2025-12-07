// src/utils/jwt.ts
import { ENV } from "@/config/env.js";
import jwt, { SignOptions } from "jsonwebtoken";


export interface JwtPayload {
  userId: string;
  role: "teacher" | "student";
}

// Pre-define options with correct type
const signOptions: SignOptions = {
  // TypeScript sometimes complains here, so we nudge it a bit:
  expiresIn: ENV.JWT_EXPIRES_IN as SignOptions["expiresIn"],
};

export function signAccessToken(payload: JwtPayload): string {
  return jwt.sign(payload, ENV.JWT_SECRET, signOptions);
}

export function verifyAccessToken(token: string): JwtPayload {
  return jwt.verify(token, ENV.JWT_SECRET) as JwtPayload;
}

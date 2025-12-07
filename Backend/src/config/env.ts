// src/config/env.ts
import dotenv from "dotenv";

dotenv.config();

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`❌ Missing required environment variable: ${name}`);
  }
  return value;
}

export const ENV = {
  PORT: Number(process.env.PORT) || 3000,
  NODE_ENV: process.env.NODE_ENV ?? "development",

  // Required in production
  JWT_SECRET: process.env.JWT_SECRET ?? "dev-secret",
  
  // Always use string (jsonwebtoken supports "15m", "1h", "7d", etc.)
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN ?? "1d",
} as const;

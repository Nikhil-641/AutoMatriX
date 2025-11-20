// src/lib/prisma.ts
import { PrismaClient } from "@prisma/client";

const globalForPrisma = global as unknown as { db: PrismaClient };

export const db =
  globalForPrisma.db ||
  new PrismaClient({
    log: ["query", "error", "warn"], // optional, helpful in dev
  });

if (process.env.NODE_ENV !== "production") globalForPrisma.db = db;

export default db;

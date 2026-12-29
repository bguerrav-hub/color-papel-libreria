import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

const crear = () =>
  new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });

// En desarrollo, Next recarga los módulos: se reutiliza la misma conexión.
const g = globalThis as unknown as { prisma?: ReturnType<typeof crear> };
export const db = g.prisma ?? crear();
if (process.env.NODE_ENV !== "production") g.prisma = db;

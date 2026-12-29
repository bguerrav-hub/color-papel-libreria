import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations", seed: "tsx prisma/seed.ts" },
  // No se usa env() para que `prisma generate` funcione aunque falte el .env.
  datasource: { url: process.env.DATABASE_URL ?? "" },
});

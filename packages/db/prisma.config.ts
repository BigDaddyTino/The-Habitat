import { fileURLToPath } from "node:url";
import path from "node:path";
import dotenv from "dotenv";
import { defineConfig } from "prisma/config";

dotenv.config({ path: path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../.env") });

// Allow offline `prisma generate` (e.g. CI or the agent host without a DB .env)
// while `createPrismaClient()` still strictly requires a real DATABASE_URL at runtime.
const codegenFallbackUrl = "postgresql://codegen:placeholder@127.0.0.1:5432/habitat_codegen?schema=public";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    url: process.env.DATABASE_URL?.trim() || codegenFallbackUrl,
  },
});

import "dotenv/config";
import { defineConfig } from "prisma/config";

// Migrations want a direct (non-pooled) connection. Vercel's Neon / Supabase /
// Prisma Postgres integrations use different variable names, so try them all.
const migrateUrl =
  process.env["DATABASE_URL_UNPOOLED"] ??
  process.env["POSTGRES_URL_NON_POOLING"] ??
  process.env["DATABASE_URL"] ??
  process.env["POSTGRES_PRISMA_URL"] ??
  process.env["POSTGRES_URL"];

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    url: migrateUrl,
  },
});

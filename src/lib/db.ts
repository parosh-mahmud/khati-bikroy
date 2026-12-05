import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

// Re-use a single client across hot reloads in development.
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

// Vercel's Postgres integrations (Neon, Supabase, Prisma Postgres) use
// different variable names; DATABASE_URL wins when set.
export const databaseUrl =
  process.env.DATABASE_URL ?? process.env.POSTGRES_PRISMA_URL ?? process.env.POSTGRES_URL;

function createClient() {
  if (!databaseUrl) throw new Error("DATABASE_URL is not set (connect a Postgres database)");
  return new PrismaClient({ adapter: new PrismaPg({ connectionString: databaseUrl }) });
}

export const db = globalForPrisma.prisma ?? createClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = db;

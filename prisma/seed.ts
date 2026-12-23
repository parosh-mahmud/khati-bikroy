import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

const db = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }),
});

// The catalogue itself is created by the fresh_catalog migration and then
// edited in the admin panel, so this only sets up the first admin.
async function main() {
  // Admin account. The "change-me-123" fallback is only allowed on a local DB,
  // so a hosted database never gets a well-known password.
  const email = process.env.ADMIN_EMAIL ?? "admin@khatibikroy.com";
  const isLocal = /@(localhost|127.0.0.1)[:/]/.test(process.env.DATABASE_URL ?? "");
  const password = process.env.ADMIN_PASSWORD ?? (isLocal ? "change-me-123" : undefined);
  if (!password) {
    console.warn("Skipped admin user: set ADMIN_PASSWORD and re-run the seed to create it.");
    return;
  }
  await db.adminUser.upsert({
    where: { email },
    update: {},
    create: { email, name: "Admin", role: "SUPER_ADMIN", passwordHash: await bcrypt.hash(password, 10) },
  });
  console.log("Admin:", email);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());

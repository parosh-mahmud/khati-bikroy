-- AlterTable
ALTER TABLE "AdminUser" ADD COLUMN     "isActive" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "lastLoginAt" TIMESTAMP(3),
ADD COLUMN     "role" TEXT NOT NULL DEFAULT 'ADMIN',
ADD COLUMN     "sessionVersion" INTEGER NOT NULL DEFAULT 0;

-- Admins from before roles existed had full access: keep that.
UPDATE "AdminUser" SET "role" = 'SUPER_ADMIN';

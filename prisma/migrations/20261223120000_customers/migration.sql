-- CreateTable
CREATE TABLE "Customer" (
    "id" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "address" TEXT NOT NULL,
    "area" TEXT NOT NULL,
    "note" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Customer_pkey" PRIMARY KEY ("id")
);

-- AlterTable
ALTER TABLE "Order" ADD COLUMN "customerId" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "Customer_phone_key" ON "Customer"("phone");

-- CreateIndex
CREATE INDEX "Order_customerId_idx" ON "Order"("customerId");

-- AddForeignKey
ALTER TABLE "Order" ADD CONSTRAINT "Order_customerId_fkey" FOREIGN KEY ("customerId") REFERENCES "Customer"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- One customer per phone number from past orders, with the latest details.
INSERT INTO "Customer" ("id", "phone", "name", "address", "area", "createdAt", "updatedAt")
SELECT DISTINCT ON (o."phone")
  gen_random_uuid()::text, o."phone", o."customerName", o."address", o."area",
  min(o."createdAt") OVER (PARTITION BY o."phone"), o."createdAt"
FROM "Order" o
ORDER BY o."phone", o."createdAt" DESC;

UPDATE "Order" o SET "customerId" = c."id" FROM "Customer" c WHERE c."phone" = o."phone";

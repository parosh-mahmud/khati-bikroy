-- AlterTable
ALTER TABLE "Order" ADD COLUMN     "createdBy" TEXT,
ADD COLUMN     "discount" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "source" TEXT NOT NULL DEFAULT 'WEBSITE';

-- CreateIndex
CREATE INDEX "Order_source_idx" ON "Order"("source");

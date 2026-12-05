import { cacheLife, cacheTag } from "next/cache";
import type { Prisma } from "@/generated/prisma/client";
import { db } from "@/lib/db";

/**
 * Public catalogue queries. All are cached with the "catalog" tag;
 * admin mutations call updateTag/revalidateTag("catalog") to refresh them.
 */

export const productInclude = {
  variants: { orderBy: { sortOrder: "asc" } },
  images: { orderBy: { sortOrder: "asc" } },
  category: { select: { slug: true, nameBn: true, nameEn: true } },
} satisfies Prisma.ProductInclude;

export type ProductWithRelations = Prisma.ProductGetPayload<{ include: typeof productInclude }>;

const activeProduct = { isActive: true, category: { isActive: true } } satisfies Prisma.ProductWhereInput;

export async function getCategories() {
  "use cache";
  cacheLife("hours");
  cacheTag("catalog");
  return db.category.findMany({
    where: { isActive: true },
    orderBy: { sortOrder: "asc" },
    include: { _count: { select: { products: { where: { isActive: true } } } } },
  });
}

export async function getCategoryBySlug(slug: string) {
  "use cache";
  cacheLife("hours");
  cacheTag("catalog");
  return db.category.findFirst({ where: { slug, isActive: true } });
}

export async function getFeaturedProducts(take = 8) {
  "use cache";
  cacheLife("hours");
  cacheTag("catalog");
  return db.product.findMany({
    where: { ...activeProduct, isFeatured: true },
    include: productInclude,
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    take,
  });
}

export async function getNewProducts(take = 8) {
  "use cache";
  cacheLife("hours");
  cacheTag("catalog");
  return db.product.findMany({
    where: activeProduct,
    include: productInclude,
    orderBy: { createdAt: "desc" },
    take,
  });
}

export async function getProductsByCategory(slug: string, take?: number) {
  "use cache";
  cacheLife("hours");
  cacheTag("catalog");
  return db.product.findMany({
    where: { ...activeProduct, category: { slug, isActive: true } },
    include: productInclude,
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    take,
  });
}

export async function getAllProducts() {
  "use cache";
  cacheLife("hours");
  cacheTag("catalog");
  return db.product.findMany({
    where: activeProduct,
    include: productInclude,
    orderBy: [{ isFeatured: "desc" }, { sortOrder: "asc" }, { createdAt: "desc" }],
  });
}

export async function searchProducts(query: string) {
  "use cache";
  cacheLife("minutes");
  cacheTag("catalog");
  const q = query.trim();
  if (!q) return [];
  return db.product.findMany({
    where: {
      ...activeProduct,
      OR: [
        { nameEn: { contains: q, mode: "insensitive" } },
        { nameBn: { contains: q, mode: "insensitive" } },
        { summaryBn: { contains: q, mode: "insensitive" } },
        { origin: { contains: q, mode: "insensitive" } },
      ],
    },
    include: productInclude,
    take: 40,
  });
}

export async function getProductBySlug(slug: string) {
  "use cache";
  cacheLife("hours");
  cacheTag("catalog");
  return db.product.findFirst({ where: { ...activeProduct, slug }, include: productInclude });
}

export async function getRelatedProducts(categoryId: string, excludeId: string, take = 4) {
  "use cache";
  cacheLife("hours");
  cacheTag("catalog");
  return db.product.findMany({
    where: { ...activeProduct, categoryId, id: { not: excludeId } },
    include: productInclude,
    take,
  });
}

export async function getProductSlugs() {
  "use cache";
  cacheLife("hours");
  cacheTag("catalog");
  const rows = await db.product.findMany({ where: activeProduct, select: { slug: true } });
  return rows.map((r) => r.slug);
}

export async function getCategorySlugs() {
  "use cache";
  cacheLife("hours");
  cacheTag("catalog");
  const rows = await db.category.findMany({ where: { isActive: true }, select: { slug: true } });
  return rows.map((r) => r.slug);
}

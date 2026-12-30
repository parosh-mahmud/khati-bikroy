import { cacheLife, cacheTag } from "next/cache";
import type { Prisma } from "@/generated/prisma/client";
import { db } from "@/lib/db";
import { getPictureRatio } from "@/lib/picture-ratio";
import { reviewTotals } from "@/lib/reviews";
import { descriptionToHtml, richTextToPlain } from "@/lib/rich-text";

/**
 * Public catalogue queries. All are cached with the "catalog" tag;
 * admin mutations call updateTag/revalidateTag("catalog") to refresh them.
 */

export const productInclude = {
  variants: { orderBy: { sortOrder: "asc" } },
  images: { orderBy: { sortOrder: "asc" } },
  category: { select: { slug: true, nameBn: true, nameEn: true, parentId: true, parent: { select: { slug: true, nameBn: true } } } },
} satisfies Prisma.ProductInclude;

export type ProductWithRelations = Prisma.ProductGetPayload<{ include: typeof productInclude }>;

/** Hiding a category hides its subcategories too. */
const activeCategory = {
  isActive: true,
  OR: [{ parentId: null }, { parent: { isActive: true } }],
} satisfies Prisma.CategoryWhereInput;

const activeProduct = { isActive: true, category: activeCategory } satisfies Prisma.ProductWhereInput;

const activeChildren = {
  where: { isActive: true },
  orderBy: [{ sortOrder: "asc" }, { nameEn: "asc" }],
  select: { id: true, slug: true, nameBn: true, nameEn: true, inMenu: true },
} satisfies Prisma.Category$childrenArgs;

/** Top-level categories, each with its subcategories. */
export async function getCategories() {
  "use cache";
  cacheLife("hours");
  cacheTag("catalog");
  return db.category.findMany({
    where: { isActive: true, parentId: null },
    orderBy: { sortOrder: "asc" },
    include: { children: activeChildren, _count: { select: { products: { where: { isActive: true } } } } },
  });
}

export async function getCategoryBySlug(slug: string) {
  "use cache";
  cacheLife("hours");
  cacheTag("catalog");
  return db.category.findFirst({
    where: { slug, ...activeCategory },
    include: { children: activeChildren, parent: { include: { children: activeChildren } } },
  });
}

/** Active homepage banners, both slots, in admin order, with each picture's shape. */
export async function getBanners() {
  "use cache";
  cacheLife("hours");
  cacheTag("catalog");
  const banners = await db.banner.findMany({
    where: { isActive: true },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    select: { id: true, slot: true, imageUrl: true, title: true, showTitle: true, href: true },
  });
  return Promise.all(banners.map(async (b) => ({ ...b, ratio: await getPictureRatio(b.imageUrl) })));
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

/** Products of a category, its subcategories included. */
export async function getProductsByCategory(slug: string, take?: number) {
  "use cache";
  cacheLife("hours");
  cacheTag("catalog");
  return db.product.findMany({
    where: { ...activeProduct, category: { AND: [activeCategory, { OR: [{ slug }, { parent: { slug } }] }] } },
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
        { category: { nameBn: { contains: q, mode: "insensitive" } } },
        { category: { nameEn: { contains: q, mode: "insensitive" } } },
      ],
    },
    include: productInclude,
    take: 40,
  });
}

/** Cached, because cleaning the HTML is the same work every time. */
export async function getDescriptionHtml(text: string | null) {
  "use cache";
  cacheLife("days");
  return descriptionToHtml(text);
}

/** A summary without formatting. Cached like getDescriptionHtml. */
export async function getPlainText(text: string | null) {
  "use cache";
  cacheLife("days");
  return richTextToPlain(text);
}

export async function getProductBySlug(slug: string) {
  "use cache";
  cacheLife("hours");
  cacheTag("catalog");
  return db.product.findFirst({ where: { ...activeProduct, slug }, include: productInclude });
}

/** Approved reviews of a product, newest first, with the rating totals. Never includes phone numbers. */
export async function getReviews(productId: string) {
  "use cache";
  cacheLife("hours");
  cacheTag("catalog");
  const where = { productId, status: "APPROVED" };
  const [groups, list] = await Promise.all([
    db.review.groupBy({ by: ["rating"], where, _count: true }),
    db.review.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take: 100,
      select: { id: true, name: true, rating: true, body: true, images: true, createdAt: true },
    }),
  ]);
  return { ...reviewTotals(groups.map((g) => ({ rating: g.rating, count: g._count }))), list };
}

/** Same category first, then the rest of the parent category, then anything else. */
export async function getRelatedProducts(categoryId: string, parentId: string | null, excludeId: string, take = 5) {
  "use cache";
  cacheLife("hours");
  cacheTag("catalog");
  const orderBy = [{ sortOrder: "asc" }, { createdAt: "desc" }] satisfies Prisma.ProductOrderByWithRelationInput[];
  const same = await db.product.findMany({
    where: { ...activeProduct, categoryId, id: { not: excludeId } },
    include: productInclude,
    orderBy,
    take,
  });
  if (same.length === take) return same;
  const top = parentId ?? categoryId;
  const others = await db.product.findMany({
    where: { ...activeProduct, categoryId: { not: categoryId }, category: { AND: [activeCategory, { OR: [{ id: top }, { parentId: top }] }] } },
    include: productInclude,
    orderBy,
    take: take - same.length,
  });
  const found = [...same, ...others];
  if (found.length === take) return found;
  const rest = await db.product.findMany({
    where: { ...activeProduct, id: { notIn: [excludeId, ...found.map((p) => p.id)] } },
    include: productInclude,
    orderBy: [{ isFeatured: "desc" }, ...orderBy],
    take: take - found.length,
  });
  return [...found, ...rest];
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
  const rows = await db.category.findMany({ where: activeCategory, select: { slug: true } });
  return rows.map((r) => r.slug);
}

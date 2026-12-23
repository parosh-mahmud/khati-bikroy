import { Prisma } from "@/generated/prisma/client";
import { db } from "@/lib/db";
import { dhakaDay, toLatinDigits } from "@/lib/format";
import { delivery, type DeliveryArea } from "@/lib/site";

const DAY_MS = 24 * 60 * 60 * 1000;
export const INACTIVE_DAYS = 60;

export const CUSTOMER_SEGMENTS = ["NEW", "REPEAT", "INACTIVE", "DUE"] as const;
export type CustomerSegment = (typeof CUSTOMER_SEGMENTS)[number];

export const segmentLabel: Record<CustomerSegment, string> = {
  NEW: "One order",
  REPEAT: "Repeat (2+ orders)",
  INACTIVE: `No order in ${INACTIVE_DAYS} days`,
  DUE: "Has payment due",
};

export const CUSTOMER_SORTS = ["recent", "value", "orders", "due", "name"] as const;
export type CustomerSort = (typeof CUSTOMER_SORTS)[number];

export const sortLabel: Record<CustomerSort, string> = {
  recent: "Latest order",
  value: "Highest order value",
  orders: "Most orders",
  due: "Highest due",
  name: "Name",
};

const orderBy: Record<CustomerSort, Prisma.Sql> = {
  recent: Prisma.sql`s."lastOrderAt" DESC NULLS LAST`,
  value: Prisma.sql`s."value" DESC`,
  orders: Prisma.sql`s."orders" DESC`,
  due: Prisma.sql`s."due" DESC`,
  name: Prisma.sql`lower(c."name")`,
};

export type CustomerRow = {
  id: string;
  phone: string;
  name: string;
  address: string;
  area: string;
  note: string | null;
  createdAt: Date;
  /** Order figures leave out cancelled orders. */
  orders: number;
  value: number;
  due: number;
  lastOrderAt: Date | null;
};

type SearchParams = Record<string, string | string[] | undefined>;

/** Reads the customer list / CSV filters from the URL. */
export function parseCustomerFilters(sp: SearchParams) {
  const text = (v: SearchParams[string]) => (typeof v === "string" ? v.trim() || undefined : undefined);
  const day = (v: SearchParams[string]) => (typeof v === "string" && dhakaDay(v) ? v : undefined);
  return {
    q: text(sp.q),
    segment: CUSTOMER_SEGMENTS.find((s) => s === sp.segment),
    area: (Object.keys(delivery) as DeliveryArea[]).find((a) => a === sp.area),
    product: text(sp.product),
    from: day(sp.from),
    to: day(sp.to),
    sort: CUSTOMER_SORTS.find((s) => s === sp.sort),
  };
}

export type CustomerFilters = ReturnType<typeof parseCustomerFilters>;

// columns are UTC timestamps without a zone
const ts = (d: Date) => Prisma.sql`${d.toISOString()}::timestamp`;

const stats = Prisma.sql`
  SELECT c."id",
    count(o."id")::int AS "orders",
    coalesce(sum(o."total"), 0)::int AS "value",
    coalesce(sum(greatest(o."total" - o."paidAmount", 0)), 0)::int AS "due",
    max(o."createdAt") AS "lastOrderAt"
  FROM "Customer" c
  LEFT JOIN "Order" o ON o."customerId" = c."id" AND o."status" <> 'CANCELLED'
  GROUP BY c."id"`;

function whereSql(f: CustomerFilters) {
  const and: Prisma.Sql[] = [Prisma.sql`true`];
  if (f.q) {
    const q = f.q.toLowerCase();
    const phone = toLatinDigits(f.q).replace(/[\s\-()+]/g, "").replace(/^88(?=01)/, "");
    and.push(Prisma.sql`(strpos(lower(c."name"), ${q}) > 0 OR strpos(lower(c."address"), ${q}) > 0 OR (${phone} <> '' AND strpos(c."phone", ${phone}) > 0))`);
  }
  if (f.area) and.push(Prisma.sql`c."area" = ${f.area}`);
  if (f.segment === "NEW") and.push(Prisma.sql`s."orders" = 1`);
  if (f.segment === "REPEAT") and.push(Prisma.sql`s."orders" >= 2`);
  if (f.segment === "INACTIVE") and.push(Prisma.sql`s."lastOrderAt" < ${ts(new Date(Date.now() - INACTIVE_DAYS * DAY_MS))}`);
  if (f.segment === "DUE") and.push(Prisma.sql`s."due" > 0`);
  if (f.from) and.push(Prisma.sql`s."lastOrderAt" >= ${ts(dhakaDay(f.from)!)}`);
  if (f.to) and.push(Prisma.sql`s."lastOrderAt" < ${ts(new Date(dhakaDay(f.to)!.getTime() + DAY_MS))}`);
  if (f.product) {
    and.push(Prisma.sql`EXISTS (
      SELECT 1 FROM "Order" o JOIN "OrderItem" i ON i."orderId" = o."id"
      WHERE o."customerId" = c."id" AND o."status" <> 'CANCELLED' AND i."productId" = ${f.product})`);
  }
  return Prisma.join(and, " AND ");
}

/** Matching customers with their order figures. Omit `take` for all of them. */
export function listCustomers(f: CustomerFilters, page?: { take: number; skip: number }) {
  return db.$queryRaw<CustomerRow[]>`
    WITH s AS (${stats})
    SELECT c."id", c."phone", c."name", c."address", c."area", c."note", c."createdAt",
      s."orders", s."value", s."due", s."lastOrderAt"
    FROM "Customer" c JOIN s ON s."id" = c."id"
    WHERE ${whereSql(f)}
    ORDER BY ${orderBy[f.sort ?? "recent"]}, c."id"
    ${page ? Prisma.sql`LIMIT ${page.take} OFFSET ${page.skip}` : Prisma.empty}`;
}

/** Totals over every matching customer, not just the current page. */
export async function customerTotals(f: CustomerFilters) {
  const [row] = await db.$queryRaw<{ customers: number; repeat: number; value: number; due: number }[]>`
    WITH s AS (${stats})
    SELECT count(*)::int AS "customers",
      (count(*) FILTER (WHERE s."orders" >= 2))::int AS "repeat",
      coalesce(sum(s."value"), 0)::float8 AS "value",
      coalesce(sum(s."due"), 0)::float8 AS "due"
    FROM "Customer" c JOIN s ON s."id" = c."id"
    WHERE ${whereSql(f)}`;
  return row;
}

/** One customer with order figures, by id or (normalised) phone. */
export async function getCustomer(by: { id: string } | { phone: string }) {
  const match = "id" in by ? Prisma.sql`c."id" = ${by.id}` : Prisma.sql`c."phone" = ${by.phone}`;
  const rows = await db.$queryRaw<CustomerRow[]>`
    WITH s AS (${stats})
    SELECT c."id", c."phone", c."name", c."address", c."area", c."note", c."createdAt",
      s."orders", s."value", s."due", s."lastOrderAt"
    FROM "Customer" c JOIN s ON s."id" = c."id"
    WHERE ${match}`;
  return rows[0] ?? null;
}

/** Builds a link that keeps the active filters. */
export function customerHref(path: string, filters: Partial<CustomerFilters>, page = 1) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(filters)) if (value) params.set(key, value);
  if (page > 1) params.set("page", String(page));
  return params.size ? `${path}?${params}` : path;
}

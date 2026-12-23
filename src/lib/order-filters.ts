import type { Prisma } from "@/generated/prisma/client";
import { db } from "@/lib/db";
import { dhakaDay } from "@/lib/format";
import { ORDER_SOURCES, ORDER_STATUSES, PAYMENT_STATUSES, paymentLabel, sourceLabel, statusLabel } from "@/lib/site";

const DAY_MS = 24 * 60 * 60 * 1000;

type SearchParams = Record<string, string | string[] | undefined>;

/** Reads the order list / PDF report filters from the URL. */
export function parseOrderFilters(sp: SearchParams) {
  const filters = {
    status: ORDER_STATUSES.find((s) => s === sp.status),
    source: ORDER_SOURCES.find((s) => s === sp.source),
    payment: PAYMENT_STATUSES.find((s) => s === sp.payment),
    from: typeof sp.from === "string" && dhakaDay(sp.from) ? sp.from : undefined,
    to: typeof sp.to === "string" && dhakaDay(sp.to) ? sp.to : undefined,
    q: typeof sp.q === "string" ? sp.q.trim() || undefined : undefined,
  };
  const { status, source, payment, from, to, q } = filters;

  const and: Prisma.OrderWhereInput[] = [];
  if (source) and.push({ source });
  if (from) and.push({ createdAt: { gte: dhakaDay(from)! } });
  if (to) and.push({ createdAt: { lt: new Date(dhakaDay(to)!.getTime() + DAY_MS) } });
  if (q) {
    and.push({
      OR: [{ orderNo: { contains: q.toUpperCase() } }, { phone: { contains: q } }, { customerName: { contains: q, mode: "insensitive" } }],
    });
  }
  // same rules as paymentStatus() in lib/site.ts
  if (payment === "PAID") and.push({ paidAmount: { gte: db.order.fields.total } });
  if (payment === "PARTIAL") and.push({ paidAmount: { gt: 0, lt: db.order.fields.total } });
  if (payment === "UNPAID") and.push({ paidAmount: { lte: 0, lt: db.order.fields.total } });
  if (payment === "DUE") and.push({ paidAmount: { lt: db.order.fields.total } }, { status: { not: "CANCELLED" } });

  return {
    filters,
    whereAnyStatus: { AND: and } satisfies Prisma.OrderWhereInput,
    where: { AND: status ? [...and, { status }] : and } satisfies Prisma.OrderWhereInput,
  };
}

export type OrderFilters = ReturnType<typeof parseOrderFilters>["filters"];

/** Filters in words, for the PDF and Excel headers. */
export function describeOrderFilters(f: OrderFilters) {
  const parts = [
    f.from && `From ${f.from}`,
    f.to && `To ${f.to}`,
    f.status && statusLabel[f.status].en,
    f.payment && `Payment: ${paymentLabel[f.payment].en}`,
    f.source && sourceLabel[f.source],
    f.q && `Search: ${f.q}`,
  ].filter(Boolean);
  return parts.join(" · ") || "All orders";
}

/** Builds a link that keeps the active filters. */
export function orderFilterHref(path: string, filters: Partial<OrderFilters>) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(filters)) if (value) params.set(key, value);
  return params.size ? `${path}?${params}` : path;
}

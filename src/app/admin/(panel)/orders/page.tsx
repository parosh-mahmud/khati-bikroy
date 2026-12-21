import type { Metadata } from "next";
import Link from "next/link";
import { btnPrimary, Card, PageTitle, StatusBadge } from "@/components/admin/AdminUI";
import type { Prisma } from "@/generated/prisma/client";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatDate } from "@/lib/format";
import { delivery, ORDER_SOURCES, ORDER_STATUSES, sourceLabel, statusLabel, type DeliveryArea, type OrderSource, type OrderStatus } from "@/lib/site";

export const metadata: Metadata = { title: "Orders" };

export default async function AdminOrdersPage(props: PageProps<"/admin/orders">) {
  await requireAdmin();
  const sp = await props.searchParams;
  const status = typeof sp.status === "string" && (ORDER_STATUSES as readonly string[]).includes(sp.status) ? (sp.status as OrderStatus) : null;
  const source = ORDER_SOURCES.find((s) => s === sp.source) ?? null;
  const q = typeof sp.q === "string" ? sp.q.trim() : "";

  const where: Prisma.OrderWhereInput = {
    ...(status ? { status } : {}),
    ...(source ? { source } : {}),
    ...(q ? { OR: [{ orderNo: { contains: q.toUpperCase() } }, { phone: { contains: q } }, { customerName: { contains: q, mode: "insensitive" } }] } : {}),
  };

  const [orders, counts] = await Promise.all([
    db.order.findMany({ where, orderBy: { createdAt: "desc" }, take: 100, include: { _count: { select: { items: true } } } }),
    db.order.groupBy({ by: ["status"], _count: true, where: { ...where, status: undefined } }),
  ]);
  const countOf = (s: string) => counts.find((c) => c.status === s)?._count ?? 0;

  const statusHref = (s?: OrderStatus) => {
    const params = new URLSearchParams({ ...(s && { status: s }), ...(source && { source }), ...(q && { q }) });
    return `/admin/orders${params.size ? `?${params}` : ""}`;
  };

  return (
    <>
      <PageTitle title="Orders">
        <div className="flex flex-wrap gap-2">
          <form className="flex flex-wrap gap-2">
            {status && <input type="hidden" name="status" value={status} />}
            <select name="source" defaultValue={source ?? ""} aria-label="Order source" className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm">
              <option value="">All sources</option>
              {ORDER_SOURCES.map((s) => (
                <option key={s} value={s}>{sourceLabel[s]}</option>
              ))}
            </select>
          <input name="q" defaultValue={q} placeholder="Order no, phone or name" className="w-64 rounded-lg border border-gray-300 px-3 py-2 text-sm" />
            <button className="rounded-lg bg-paddy px-4 text-sm font-semibold text-white">Search</button>
          </form>
          <Link href="/admin/orders/new" className={btnPrimary}>+ New order</Link>
        </div>
      </PageTitle>

      <div className="mb-4 flex flex-wrap gap-2">
        <Link href={statusHref()} className={`rounded-full px-3 py-1.5 text-sm ${!status ? "bg-paddy text-white" : "bg-white ring-1 ring-gray-200"}`}>
          All
        </Link>
        {ORDER_STATUSES.map((s) => (
          <Link
            key={s}
            href={statusHref(s)}
            className={`rounded-full px-3 py-1.5 text-sm ${status === s ? "bg-paddy text-white" : "bg-white ring-1 ring-gray-200"}`}
          >
            {statusLabel[s].en} ({countOf(s)})
          </Link>
        ))}
      </div>

      <Card className="overflow-x-auto p-0">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-left text-xs uppercase tracking-wide text-gray-500">
            <tr>
              <th className="px-4 py-3">Order</th>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Source</th>
              <th className="px-4 py-3">Area</th>
              <th className="px-4 py-3">Items</th>
              <th className="px-4 py-3">Total</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {orders.map((o) => (
              <tr key={o.id} className="hover:bg-gray-50">
                <td className="px-4 py-3">
                  <Link href={`/admin/orders/${o.id}`} className="font-semibold text-paddy">{o.orderNo}</Link>
                  <p className="text-xs text-gray-500">{formatDate(o.createdAt)}</p>
                </td>
                <td className="px-4 py-3">
                  {o.customerName}
                  <p className="text-xs text-gray-500">{o.phone}</p>
                </td>
                <td className="px-4 py-3 text-xs">{sourceLabel[o.source as OrderSource] ?? o.source}</td>
                <td className="px-4 py-3 text-xs">{delivery[o.area as DeliveryArea]?.labelEn ?? o.area}</td>
                <td className="px-4 py-3">{o._count.items}</td>
                <td className="px-4 py-3 font-semibold">৳{o.total.toLocaleString("en-IN")}</td>
                <td className="px-4 py-3"><StatusBadge status={o.status} /></td>
              </tr>
            ))}
            {orders.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-12 text-center text-gray-500">No orders found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </Card>
    </>
  );
}

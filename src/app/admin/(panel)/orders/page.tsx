import type { Metadata } from "next";
import Link from "next/link";
import { deleteOrder } from "@/app/admin/actions";
import { ConfirmSubmit } from "@/components/admin/ClientBits";
import { btnGhost, btnPrimary, Card, PageTitle, PaymentBadge, StatusBadge } from "@/components/admin/AdminUI";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatDate } from "@/lib/format";
import { orderFilterHref, parseOrderFilters } from "@/lib/order-filters";
import { areaLabel, ORDER_SOURCES, ORDER_STATUSES, PAYMENT_STATUSES, paymentLabel, sourceLabel, statusLabel, type OrderSource, type OrderStatus } from "@/lib/site";

export const metadata: Metadata = { title: "Orders" };

export default async function AdminOrdersPage(props: PageProps<"/admin/orders">) {
  await requireAdmin();
  const sp = await props.searchParams;
  const { filters, where, whereAnyStatus } = parseOrderFilters(sp);
  const { status, source, payment, from, to, q } = filters;

  const [orders, counts] = await Promise.all([
    db.order.findMany({ where, orderBy: { createdAt: "desc" }, take: 100, include: { _count: { select: { items: true } } } }),
    db.order.groupBy({ by: ["status"], _count: true, where: whereAnyStatus }),
  ]);
  const countOf = (s: string) => counts.find((c) => c.status === s)?._count ?? 0;

  const statusHref = (s?: OrderStatus) => orderFilterHref("/admin/orders", { ...filters, status: s });
  const field = "rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm";

  return (
    <>
      <PageTitle title="Orders">
        <div className="flex flex-wrap gap-2">
          <Link href="/admin/orders/buying" className={btnGhost}>Buying list</Link>
          <a href={orderFilterHref("/admin/orders/export", filters)} className={btnGhost}>Download Excel</a>
          <Link href={orderFilterHref("/admin/orders/report", filters)} className={btnGhost}>Download PDF</Link>
          <Link href="/admin/orders/new" className={btnPrimary}>+ New order</Link>
        </div>
      </PageTitle>

      <form className="mb-4 flex flex-wrap items-end gap-2">
        {status && <input type="hidden" name="status" value={status} />}
        <input name="q" defaultValue={q} placeholder="Order no, phone or name" aria-label="Search orders" className={`${field} w-56`} />
        <select name="payment" defaultValue={payment ?? ""} aria-label="Payment" className={field}>
          <option value="">Any payment</option>
          {PAYMENT_STATUSES.map((s) => (
            <option key={s} value={s}>{paymentLabel[s].en}</option>
          ))}
        </select>
        <select name="source" defaultValue={source ?? ""} aria-label="Order source" className={field}>
          <option value="">All sources</option>
          {ORDER_SOURCES.map((s) => (
            <option key={s} value={s}>{sourceLabel[s]}</option>
          ))}
        </select>
        <label className="text-xs text-gray-500">From <input type="date" name="from" defaultValue={from} className={field} /></label>
        <label className="text-xs text-gray-500">To <input type="date" name="to" defaultValue={to} className={field} /></label>
        <button className={btnPrimary}>Apply</button>
        {Object.values(filters).some(Boolean) && <Link href="/admin/orders" className="self-center text-sm text-gray-500 hover:text-paddy">Clear</Link>}
      </form>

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
              <th className="px-3 py-3">Order</th>
              <th className="px-3 py-3">Customer</th>
              <th className="px-3 py-3">Source / area</th>
              <th className="px-3 py-3">Items</th>
              <th className="px-3 py-3">Total</th>
              <th className="px-3 py-3">Payment</th>
              <th className="px-3 py-3">Status</th>
              <th className="px-3 py-3"><span className="sr-only">Delete</span></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {orders.map((o) => (
              <tr key={o.id} className="hover:bg-gray-50">
                <td className="px-3 py-3">
                  <Link href={`/admin/orders/${o.id}`} className="font-semibold text-paddy">{o.orderNo}</Link>
                  <p className="text-xs text-gray-500">{formatDate(o.createdAt)}</p>
                </td>
                <td className="px-3 py-3">
                  {o.customerId ? <Link href={`/admin/customers/${o.customerId}`} className="hover:text-paddy">{o.customerName}</Link> : o.customerName}
                  <p className="text-xs text-gray-500">{o.phone}</p>
                </td>
                <td className="px-3 py-3 text-xs">
                  {sourceLabel[o.source as OrderSource] ?? o.source}
                  <p className="text-gray-500">{areaLabel(o.area)}</p>
                </td>
                <td className="px-3 py-3">{o._count.items}</td>
                <td className="px-3 py-3 font-semibold">৳{o.total.toLocaleString("en-IN")}</td>
                <td className="px-3 py-3"><PaymentBadge order={o} /></td>
                <td className="px-3 py-3"><StatusBadge status={o.status} /></td>
                <td className="px-3 py-3 text-right">
                  <form action={deleteOrder}>
                    <input type="hidden" name="id" value={o.id} />
                    <input type="hidden" name="stay" value="1" />
                    <ConfirmSubmit className="text-xs font-medium text-clay hover:underline" message={`Delete order ${o.orderNo} (${o.customerName}, ৳${o.total.toLocaleString("en-IN")})? This can't be undone.`}>
                      Delete
                    </ConfirmSubmit>
                  </form>
                </td>
              </tr>
            ))}
            {orders.length === 0 && (
              <tr>
                <td colSpan={8} className="px-4 py-12 text-center text-gray-500">No orders found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </Card>
      {orders.length === 100 && <p className="mt-3 text-xs text-gray-500">Showing the latest 100. Use the filters for older orders; the PDF includes all matching orders.</p>}
    </>
  );
}

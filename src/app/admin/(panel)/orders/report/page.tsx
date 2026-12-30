import type { Metadata } from "next";
import Link from "next/link";
import { btnGhost } from "@/components/admin/AdminUI";
import { PrintButton } from "@/components/admin/ClientBits";
import { Logo } from "@/components/shop/Misc";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatDate } from "@/lib/format";
import { describeOrderFilters, orderFilterHref, parseOrderFilters } from "@/lib/order-filters";
import { formatAmount, summarizeProducts } from "@/lib/order-summary";
import { orderDue, paymentLabel, paymentStatus, sourceLabel, statusLabel, type OrderSource, type OrderStatus } from "@/lib/site";

export const metadata: Metadata = { title: "Orders report" };

const tk = (n: number) => `৳${n.toLocaleString("en-IN")}`;

/** Every order matching the list filters, laid out for printing or saving as PDF. */
export default async function OrdersReportPage(props: PageProps<"/admin/orders/report">) {
  await requireAdmin();
  const { filters, where } = parseOrderFilters(await props.searchParams);
  const orders = await db.order.findMany({ where, orderBy: { createdAt: "desc" }, include: { items: { include: { product: { select: { sortOrder: true } } } } } });

  const active = orders.filter((o) => o.status !== "CANCELLED");
  const sum = (pick: (o: (typeof orders)[number]) => number) => active.reduce((s, o) => s + pick(o), 0);
  const products = summarizeProducts(orders);
  const totals = [
    ["Orders", String(active.length)],
    ["Product sales", tk(sum((o) => o.subtotal))],
    ["Delivery", tk(sum((o) => o.deliveryCharge))],
    ["Discount", tk(sum((o) => o.discount))],
    ["Total", tk(sum((o) => o.total))],
    ["Paid", tk(sum((o) => o.paidAmount))],
    ["Due", tk(sum(orderDue))],
  ];

  return (
    <>
      <style>{"@page { size: A4 landscape; margin: 10mm; }"}</style>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 print:hidden">
        <Link href={orderFilterHref("/admin/orders", filters)} className="text-sm text-gray-500 hover:text-paddy">← Orders (change filters)</Link>
        <div className="flex gap-2">
          <a href={orderFilterHref("/admin/orders/export", filters)} className={btnGhost}>Download Excel</a>
          <PrintButton />
        </div>
      </div>

      <div className="overflow-x-auto bg-white p-5 text-xs text-black shadow-sm print:overflow-visible print:p-0 print:shadow-none">
        <header className="mb-3 flex items-start justify-between gap-4">
          <Logo href="/admin" />
          <div className="text-right">
            <h1 className="text-base font-bold">Orders report</h1>
            <p>{describeOrderFilters(filters)}</p>
            <p className="text-gray-600">Printed {formatDate(new Date())}</p>
          </div>
        </header>

        <dl className="mb-4 grid grid-cols-4 gap-2 max-md:min-w-[560px] md:grid-cols-7 print:grid-cols-7">
          {totals.map(([label, value]) => (
            <div key={label} className="rounded border border-gray-300 px-2 py-1.5">
              <dt className="text-gray-600">{label}</dt>
              <dd className="text-sm font-bold">{value}</dd>
            </div>
          ))}
        </dl>

        {products.length > 0 && (
          <section className="mb-5">
            <h2 className="mb-1 text-sm font-bold">Product summary</h2>
            <table className="w-full">
              <thead>
                <tr className="border-y border-black text-left">
                  <th className="py-1 pr-3">Product</th>
                  <th className="py-1 pr-3">Total ordered</th>
                  <th className="py-1 pr-3">Still to buy</th>
                  <th className="py-1 pr-3">Not confirmed yet</th>
                  <th className="py-1 pr-3">Packs</th>
                  <th className="py-1 pr-3 text-right">Orders</th>
                  <th className="py-1 text-right">Sales</th>
                </tr>
              </thead>
              <tbody>
                {products.map((p) => (
                  <tr key={p.key} className="break-inside-avoid border-b border-gray-300">
                    <td className="py-1.5 pr-3"><span className="font-semibold">{p.nameBn}</span> {p.nameEn}</td>
                    <td className="py-1.5 pr-3 font-semibold">{formatAmount(p.total)}</td>
                    <td className="py-1.5 pr-3 font-semibold">{formatAmount(p.toBuy) || "—"}</td>
                    <td className="py-1.5 pr-3">{formatAmount(p.waiting) || "—"}</td>
                    <td className="py-1.5 pr-3">{[...p.sizes].map(([label, n]) => `${label} × ${n}`).join(", ")}</td>
                    <td className="py-1.5 pr-3 text-right">{p.orders.size}</td>
                    <td className="py-1.5 text-right">{tk(p.sales)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        )}

        <h2 className="mb-1 text-sm font-bold">Orders</h2>

        <table className="w-full">
          <thead>
            <tr className="border-y border-black text-left">
              <th className="py-1 pr-3">Order</th>
              <th className="py-1 pr-3">Customer</th>
              <th className="py-1 pr-3">Products</th>
              <th className="py-1 pr-3">Status</th>
              <th className="py-1 pr-3 text-right">Total</th>
              <th className="py-1 pr-3 text-right">Paid</th>
              <th className="py-1 pr-3 text-right">Due</th>
              <th className="py-1">Payment</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o.id} className="break-inside-avoid border-b border-gray-300 align-top">
                <td className="whitespace-nowrap py-1.5 pr-3">
                  <span className="font-semibold">{o.orderNo}</span>
                  <br />
                  {formatDate(o.createdAt)}
                  <br />
                  {sourceLabel[o.source as OrderSource] ?? o.source}
                </td>
                <td className="max-w-56 break-words py-1.5 pr-3">
                  <span className="font-semibold">{o.customerName}</span> · {o.phone}
                  <br />
                  {o.address}
                </td>
                <td className="py-1.5 pr-3">
                  {o.items.map((it) => (
                    <p key={it.id}>{it.nameBn} ({it.variantLabel}) × {it.quantity}</p>
                  ))}
                </td>
                <td className="py-1.5 pr-3">{statusLabel[o.status as OrderStatus]?.en ?? o.status}</td>
                <td className="py-1.5 pr-3 text-right">{tk(o.total)}</td>
                <td className="py-1.5 pr-3 text-right">{tk(o.paidAmount)}</td>
                <td className="py-1.5 pr-3 text-right font-semibold">{tk(orderDue(o))}</td>
                <td className="py-1.5">{paymentLabel[paymentStatus(o)].en}</td>
              </tr>
            ))}
            {orders.length === 0 && (
              <tr>
                <td colSpan={8} className="py-10 text-center text-gray-500">No orders match these filters.</td>
              </tr>
            )}
            <tr className="break-inside-avoid border-t border-black text-sm font-bold">
              <td colSpan={4} className="py-2 pr-3">
                {active.length} orders
                {orders.length > active.length && ` (+ ${orders.length - active.length} cancelled, not counted in totals)`}
              </td>
              <td className="py-2 pr-3 text-right">{tk(sum((o) => o.total))}</td>
              <td className="py-2 pr-3 text-right">{tk(sum((o) => o.paidAmount))}</td>
              <td className="py-2 pr-3 text-right">{tk(sum(orderDue))}</td>
              <td />
            </tr>
          </tbody>
        </table>
      </div>
    </>
  );
}

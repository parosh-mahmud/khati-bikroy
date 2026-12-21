import type { Metadata } from "next";
import Link from "next/link";
import { PrintButton } from "@/components/admin/ClientBits";
import { Logo } from "@/components/shop/Misc";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatDate } from "@/lib/format";
import { orderFilterHref, parseOrderFilters } from "@/lib/order-filters";
import { orderDue, paymentLabel, paymentStatus, sourceLabel, statusLabel, type OrderSource, type OrderStatus } from "@/lib/site";

export const metadata: Metadata = { title: "Orders report" };

const tk = (n: number) => `৳${n.toLocaleString("en-IN")}`;

/** Every order matching the list filters, laid out for printing or saving as PDF. */
export default async function OrdersReportPage(props: PageProps<"/admin/orders/report">) {
  await requireAdmin();
  const { filters, where } = parseOrderFilters(await props.searchParams);
  const orders = await db.order.findMany({ where, orderBy: { createdAt: "desc" }, include: { items: true } });

  const active = orders.filter((o) => o.status !== "CANCELLED");
  const sum = (pick: (o: (typeof orders)[number]) => number) => active.reduce((s, o) => s + pick(o), 0);
  const applied = [
    filters.from && `From ${filters.from}`,
    filters.to && `To ${filters.to}`,
    filters.status && statusLabel[filters.status].en,
    filters.payment && `Payment: ${paymentLabel[filters.payment].en}`,
    filters.source && sourceLabel[filters.source],
    filters.q && `Search: ${filters.q}`,
  ].filter(Boolean);

  return (
    <>
      <style>{"@page { size: A4 landscape; margin: 10mm; }"}</style>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 print:hidden">
        <Link href={orderFilterHref("/admin/orders", filters)} className="text-sm text-gray-500 hover:text-paddy">← Orders (change filters)</Link>
        <PrintButton />
      </div>

      <div className="overflow-x-auto bg-white p-5 text-xs text-black shadow-sm print:overflow-visible print:p-0 print:shadow-none">
        <header className="mb-3 flex items-start justify-between gap-4">
          <Logo />
          <div className="text-right">
            <h1 className="text-base font-bold">Orders report</h1>
            <p>{applied.length ? applied.join(" · ") : "All orders"}</p>
            <p className="text-gray-600">Printed {formatDate(new Date())}</p>
          </div>
        </header>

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

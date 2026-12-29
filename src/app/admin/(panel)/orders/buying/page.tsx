import type { Metadata } from "next";
import Link from "next/link";
import { btnGhost, btnPrimary, Card, filterField, filterGrid, PageTitle } from "@/components/admin/AdminUI";
import { PrintButton } from "@/components/admin/ClientBits";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { dhakaDay, dhakaToday, formatDate } from "@/lib/format";
import { orderFilterHref, parseOrderFilters } from "@/lib/order-filters";
import { formatAmount, OPEN_STATUSES, summarizeProducts } from "@/lib/order-summary";
import { areaLabel, ORDER_SOURCES, orderDue, sourceLabel } from "@/lib/site";

export const metadata: Metadata = { title: "Buying list" };

const tk = (n: number) => `৳${n.toLocaleString("en-IN")}`;

/** How much of each product to buy for the orders that haven't been sent yet. */
export default async function BuyingListPage(props: PageProps<"/admin/orders/buying">) {
  await requireAdmin();
  const { filters, whereAnyStatus } = parseOrderFilters(await props.searchParams);
  const { from, to, source } = filters;
  const orders = await db.order.findMany({
    where: { AND: [whereAnyStatus, { status: { in: OPEN_STATUSES } }] },
    orderBy: { createdAt: "asc" },
    include: { items: { include: { product: { select: { sortOrder: true } } } } },
  });
  const products = summarizeProducts(orders);
  const pending = orders.filter((o) => o.status === "PENDING").length;

  const today = dhakaToday();
  const yesterday = new Date(dhakaDay(today)!.getTime() - 12 * 60 * 60 * 1000).toLocaleDateString("en-CA", { timeZone: "Asia/Dhaka" });
  const presets = [
    { label: "All open orders", from: undefined, to: undefined },
    { label: "Today", from: today, to: today },
    { label: "Yesterday", from: yesterday, to: yesterday },
  ];
  const summary = [
    ["Orders to buy for", String(orders.length - pending)],
    ["Not confirmed yet", String(pending)],
    ["Order value", tk(orders.reduce((s, o) => s + o.total, 0))],
    ["Cash to collect", tk(orders.reduce((s, o) => s + orderDue(o), 0))],
  ];

  return (
    <>
      <style>{"@page { size: A4; margin: 10mm; }"}</style>
      <PageTitle title="Buying list">
        <div className="flex flex-wrap gap-2 print:hidden">
          <Link href="/admin/orders/new" className={btnGhost}>+ New order</Link>
          <PrintButton />
        </div>
      </PageTitle>
      <p className="-mt-4 mb-4 text-sm text-gray-500">
        Orders not sent yet{from || to ? `, placed ${from === to ? from : `${from ?? "the start"} to ${to ?? "now"}`}` : ""}
        {source ? `, from ${sourceLabel[source]}` : ""}. Updated {formatDate(new Date())}.
      </p>

      <div className="mb-4 flex flex-wrap items-end gap-2 print:hidden">
        {presets.map((p) => {
          const active = p.from === from && p.to === to;
          return (
            <Link
              key={p.label}
              href={orderFilterHref("/admin/orders/buying", { source, from: p.from, to: p.to })}
              aria-current={active ? "true" : undefined}
              className={`rounded-full px-3 py-1.5 text-sm ${active ? "bg-paddy text-white" : "bg-white ring-1 ring-gray-200"}`}
            >
              {p.label}
            </Link>
          );
        })}
        <form className={`max-md:w-full ${filterGrid}`}>
          <label className="text-xs text-gray-500">From <input type="date" name="from" defaultValue={from} className={filterField} /></label>
          <label className="text-xs text-gray-500">To <input type="date" name="to" defaultValue={to} className={filterField} /></label>
          <select name="source" defaultValue={source ?? ""} aria-label="Order source" className={filterField}>
            <option value="">Online + manual</option>
            {ORDER_SOURCES.map((s) => <option key={s} value={s}>{sourceLabel[s]}</option>)}
          </select>
          <button className={btnPrimary}>Apply</button>
        </form>
      </div>

      <dl className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4 print:grid-cols-4">
        {summary.map(([label, value]) => (
          <Card key={label} className="!p-4">
            <dt className="text-xs text-gray-500">{label}</dt>
            <dd className="mt-1 text-xl font-bold">{value}</dd>
          </Card>
        ))}
      </dl>

      <Card className="mb-6 overflow-x-auto">
        <h2 className="mb-3 font-semibold">Total to buy</h2>
        <table className="stack-table w-full text-sm">
          <thead className="bg-gray-50 text-left text-xs uppercase tracking-wide text-gray-500">
            <tr>
              <th className="px-3 py-2">Product</th>
              <th className="px-3 py-2">To buy</th>
              <th className="px-3 py-2">Not confirmed yet</th>
              <th className="px-3 py-2">Packs</th>
              <th className="px-3 py-2 text-right">Orders</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {products.map((p) => (
              <tr key={p.key} className="break-inside-avoid">
                <td className="px-3 py-3">
                  <span className="font-semibold">{p.nameBn}</span>
                  <p className="text-xs text-gray-500">{p.nameEn}</p>
                </td>
                <td data-label="To buy" className="whitespace-nowrap px-3 py-3 text-lg font-bold text-paddy">{formatAmount(p.toBuy) || "—"}</td>
                <td data-label="Not confirmed" className="px-3 py-3 text-gray-500">{formatAmount(p.waiting) ? `+ ${formatAmount(p.waiting)}` : "—"}</td>
                <td data-label="Packs" className="px-3 py-3 text-xs">{[...p.sizes].map(([label, n]) => `${label} × ${n}`).join(", ")}</td>
                <td data-label="Orders" className="px-3 py-3 text-right">{p.orders.size}</td>
              </tr>
            ))}
            {products.length === 0 && (
              <tr><td colSpan={5} className="py-10 text-center text-gray-500">Nothing to buy: no open orders here.</td></tr>
            )}
          </tbody>
        </table>
        <p className="mt-3 text-xs text-gray-500">
          “To buy” counts Confirmed and Processing orders. An order leaves this list once you mark it Shipped, Delivered or Cancelled.
        </p>
      </Card>

      {products.length > 0 && <h2 className="mb-3 font-semibold">Who it is for</h2>}
      <div className="grid gap-4 lg:grid-cols-2 print:grid-cols-2">
        {products.map((p) => (
          <Card key={p.key} className="self-start">
            <h3 className="mb-2 flex justify-between gap-3 font-semibold">
              <span>{p.nameBn}</span>
              <span>{formatAmount(p.total)}</span>
            </h3>
            <ul className="divide-y divide-gray-100 text-sm">
              {[...p.orders.values()].map(({ order: o, amount }) => (
                <li key={o.id} className="flex break-inside-avoid justify-between gap-3 py-2">
                  <div className="min-w-0">
                    <Link href={`/admin/orders/${o.id}`} className="font-medium hover:text-paddy">{o.customerName}</Link>
                    <p className="text-xs text-gray-500">{o.phone} · {areaLabel(o.area)}{o.status === "PENDING" && " · not confirmed"}</p>
                    {o.note && <p className="break-words text-xs text-clay">Note: {o.note}</p>}
                  </div>
                  <span className="shrink-0 font-semibold">{formatAmount(amount)}</span>
                </li>
              ))}
            </ul>
          </Card>
        ))}
      </div>
    </>
  );
}

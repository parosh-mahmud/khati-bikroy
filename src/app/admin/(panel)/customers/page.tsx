import type { Metadata } from "next";
import Link from "next/link";
import { btnGhost, btnPrimary, Card, PageTitle } from "@/components/admin/AdminUI";
import { requireAdmin } from "@/lib/auth";
import { CUSTOMER_SEGMENTS, CUSTOMER_SORTS, customerHref, customerTotals, listCustomers, parseCustomerFilters, segmentLabel, sortLabel } from "@/lib/customers";
import { db } from "@/lib/db";
import { bothNames, formatDate } from "@/lib/format";
import { areaLabel, delivery } from "@/lib/site";

export const metadata: Metadata = { title: "Customers" };

const PAGE_SIZE = 50;
const tk = (n: number) => `৳${n.toLocaleString("en-IN")}`;

export default async function CustomersPage(props: PageProps<"/admin/customers">) {
  await requireAdmin();
  const sp = await props.searchParams;
  const filters = parseCustomerFilters(sp);
  const page = Math.min(Math.max(1, Math.trunc(Number(sp.page)) || 1), 100_000);

  const [customers, totals, products] = await Promise.all([
    listCustomers(filters, { take: PAGE_SIZE, skip: (page - 1) * PAGE_SIZE }),
    customerTotals(filters),
    db.product.findMany({
      where: { OR: [{ isActive: true }, { orderItems: { some: {} } }] },
      orderBy: [{ isActive: "desc" }, { nameEn: "asc" }],
      select: { id: true, nameBn: true, nameEn: true },
    }),
  ]);
  const pages = Math.max(1, Math.ceil(totals.customers / PAGE_SIZE));
  const field = "rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm";
  const summary = [
    ["Customers", totals.customers.toLocaleString("en-IN")],
    ["Repeat customers", totals.repeat.toLocaleString("en-IN")],
    ["Order value", tk(totals.value)],
    ["Payment due", tk(totals.due)],
  ];

  return (
    <>
      <PageTitle title="Customers">
        <div className="flex flex-wrap gap-2">
          <a href={customerHref("/admin/customers/export", filters)} className={btnGhost}>Download Excel (CSV)</a>
          <Link href="/admin/orders/new" className={btnPrimary}>+ New order</Link>
        </div>
      </PageTitle>

      <form className="mb-4 flex flex-wrap items-end gap-2">
        <input name="q" defaultValue={filters.q} placeholder="Phone, name or address" aria-label="Search customers" className={`${field} w-56`} />
        <select name="segment" defaultValue={filters.segment ?? ""} aria-label="Customer type" className={field}>
          <option value="">All customers</option>
          {CUSTOMER_SEGMENTS.map((s) => <option key={s} value={s}>{segmentLabel[s]}</option>)}
        </select>
        <select name="area" defaultValue={filters.area ?? ""} aria-label="Area" className={field}>
          <option value="">All areas</option>
          {Object.entries(delivery).map(([key, d]) => <option key={key} value={key}>{d.labelEn}</option>)}
        </select>
        <select name="product" defaultValue={filters.product ?? ""} aria-label="Bought product" className={`${field} max-w-56`}>
          <option value="">Bought any product</option>
          {products.map((p) => <option key={p.id} value={p.id}>{bothNames(p, " · ")}</option>)}
        </select>
        <label className="text-xs text-gray-500">Last order from <input type="date" name="from" defaultValue={filters.from} className={field} /></label>
        <label className="text-xs text-gray-500">to <input type="date" name="to" defaultValue={filters.to} className={field} /></label>
        <select name="sort" defaultValue={filters.sort ?? "recent"} aria-label="Sort by" className={field}>
          {CUSTOMER_SORTS.map((s) => <option key={s} value={s}>Sort: {sortLabel[s]}</option>)}
        </select>
        <button className={btnPrimary}>Apply</button>
        {Object.values(filters).some(Boolean) && <Link href="/admin/customers" className="self-center text-sm text-gray-500 hover:text-paddy">Clear</Link>}
      </form>

      <dl className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {summary.map(([label, value]) => (
          <Card key={label} className="!p-4">
            <dt className="text-xs text-gray-500">{label}</dt>
            <dd className="mt-1 text-xl font-bold">{value}</dd>
          </Card>
        ))}
      </dl>

      <Card className="overflow-x-auto p-0">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-left text-xs uppercase tracking-wide text-gray-500">
            <tr>
              <th className="px-3 py-3">Customer</th>
              <th className="px-3 py-3">Address</th>
              <th className="px-3 py-3 text-right">Orders</th>
              <th className="px-3 py-3 text-right">Order value</th>
              <th className="px-3 py-3 text-right">Due</th>
              <th className="px-3 py-3">Last order</th>
              <th className="px-3 py-3"><span className="sr-only">Actions</span></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {customers.map((c) => (
              <tr key={c.id} className="hover:bg-gray-50">
                <td className="px-3 py-3">
                  <Link href={`/admin/customers/${c.id}`} className="font-semibold text-paddy">{c.name}</Link>
                  <p className="text-xs text-gray-500">{c.phone}</p>
                </td>
                <td className="max-w-64 px-3 py-3 text-xs">
                  <p className="truncate" title={c.address}>{c.address}</p>
                  <p className="text-gray-500">{areaLabel(c.area)}</p>
                </td>
                <td className="px-3 py-3 text-right">{c.orders}</td>
                <td className="px-3 py-3 text-right font-semibold">{tk(c.value)}</td>
                <td className={`px-3 py-3 text-right ${c.due > 0 ? "font-semibold text-clay" : "text-gray-400"}`}>{tk(c.due)}</td>
                <td className="whitespace-nowrap px-3 py-3 text-xs">{c.lastOrderAt ? formatDate(c.lastOrderAt) : "—"}</td>
                <td className="whitespace-nowrap px-3 py-3 text-right text-xs">
                  <Link href={`/admin/orders/new?phone=${c.phone}`} className="font-medium text-paddy">New order</Link>
                </td>
              </tr>
            ))}
            {customers.length === 0 && (
              <tr><td colSpan={7} className="px-4 py-12 text-center text-gray-500">No customers found.</td></tr>
            )}
          </tbody>
        </table>
      </Card>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-xs text-gray-500">
        <p>Order figures leave out cancelled orders.</p>
        {pages > 1 && (
          <nav className="flex items-center gap-3" aria-label="Pages">
            {page > 1 && <Link href={customerHref("/admin/customers", filters, page - 1)} className={btnGhost}>← Previous</Link>}
            <span>Page {page} of {pages}</span>
            {page < pages && <Link href={customerHref("/admin/customers", filters, page + 1)} className={btnGhost}>Next →</Link>}
          </nav>
        )}
      </div>
    </>
  );
}

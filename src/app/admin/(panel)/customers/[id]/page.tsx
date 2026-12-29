import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { deleteCustomer } from "@/app/admin/customer-actions";
import { btnGhost, btnPrimary, Card, PageTitle, PaymentBadge, StatusBadge } from "@/components/admin/AdminUI";
import { ConfirmSubmit } from "@/components/admin/ClientBits";
import { CustomerForm } from "@/components/admin/CustomerForm";
import { requireAdmin } from "@/lib/auth";
import { getCustomer } from "@/lib/customers";
import { db } from "@/lib/db";
import { formatDate } from "@/lib/format";
import { sourceLabel, type OrderSource } from "@/lib/site";

export const metadata: Metadata = { title: "Customer" };

const tk = (n: number) => `৳${n.toLocaleString("en-IN")}`;

export default async function CustomerPage(props: PageProps<"/admin/customers/[id]">) {
  const me = await requireAdmin();
  const { id } = await props.params;
  const [customer, orders, bought] = await Promise.all([
    getCustomer({ id }),
    db.order.findMany({
      where: { customerId: id },
      orderBy: { createdAt: "desc" },
      take: 100,
      include: { items: { select: { nameBn: true, variantLabel: true, quantity: true } } },
    }),
    db.orderItem.groupBy({
      by: ["nameBn", "variantLabel"],
      where: { order: { customerId: id, status: { not: "CANCELLED" } } },
      _sum: { quantity: true, lineTotal: true },
      orderBy: { _sum: { lineTotal: "desc" } },
      take: 8,
    }),
  ]);
  if (!customer) notFound();

  const summary = [
    ["Orders", String(customer.orders)],
    ["Order value", tk(customer.value)],
    ["Average order", tk(customer.orders ? Math.round(customer.value / customer.orders) : 0)],
    ["Payment due", tk(customer.due)],
  ];

  return (
    <>
      <Link href="/admin/customers" className="text-sm text-gray-500 hover:text-paddy">← Customers</Link>
      <PageTitle title={customer.name}>
        <div className="flex flex-wrap items-center gap-4 text-sm font-medium max-md:[&_a]:py-2">
          <a href={`tel:${customer.phone}`} className="text-paddy">{customer.phone}</a>
          <a href={`https://wa.me/88${customer.phone}`} target="_blank" rel="noopener noreferrer" className="text-green-600">WhatsApp</a>
          <Link href={`/admin/orders/new?phone=${customer.phone}`} className={btnPrimary}>+ New order</Link>
        </div>
      </PageTitle>

      <dl className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {summary.map(([label, value]) => (
          <Card key={label} className="!p-4">
            <dt className="text-xs text-gray-500">{label}</dt>
            <dd className="mt-1 text-xl font-bold">{value}</dd>
          </Card>
        ))}
      </dl>

      <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
        <div className="min-w-0 space-y-6">
          <Card className="overflow-x-auto">
            <h2 className="mb-3 font-semibold">Orders</h2>
            <table className="stack-table w-full text-sm">
              <tbody className="divide-y divide-gray-100">
                {orders.map((o) => (
                  <tr key={o.id} className="align-top">
                    <td className="py-3 pr-3">
                      <Link href={`/admin/orders/${o.id}`} className="font-semibold text-paddy">{o.orderNo}</Link>
                      <p className="whitespace-nowrap text-xs text-gray-500">{formatDate(o.createdAt)}</p>
                      <p className="text-xs text-gray-500">{sourceLabel[o.source as OrderSource] ?? o.source}</p>
                    </td>
                    <td data-label="Items" className="py-3 pr-3 text-xs">{o.items.map((i) => `${i.nameBn} (${i.variantLabel}) × ${i.quantity}`).join(", ")}</td>
                    <td data-label="Total" className="py-3 pr-3 text-right font-semibold">{tk(o.total)}</td>
                    <td className="space-y-1 py-3 text-right"><StatusBadge status={o.status} /> <PaymentBadge order={o} /></td>
                  </tr>
                ))}
                {orders.length === 0 && <tr><td className="py-6 text-center text-gray-500">No orders yet.</td></tr>}
              </tbody>
            </table>
            {orders.length === 100 && <p className="mt-3 text-xs text-gray-500">Showing the latest 100 orders.</p>}
          </Card>
        </div>

        <div className="space-y-6 self-start">
          <Card>
            <h2 className="mb-3 font-semibold">Details</h2>
            <CustomerForm key={customer.phone} customer={customer} />
            <p className="mt-3 text-xs text-gray-500">Customer since {formatDate(customer.createdAt)}. Past orders keep the address they were sent to.</p>
            {me.role === "SUPER_ADMIN" && (
              <form action={deleteCustomer} className="mt-4 border-t border-gray-100 pt-4">
                <input type="hidden" name="id" value={customer.id} />
                <ConfirmSubmit
                  className={`${btnGhost} text-clay`}
                  message={`Delete ${customer.name} (${customer.phone}) from the customer list? This can't be undone. Their past orders are kept.`}
                >
                  Delete customer
                </ConfirmSubmit>
              </form>
            )}
          </Card>
          {bought.length > 0 && (
            <Card>
              <h2 className="mb-3 font-semibold">Most bought</h2>
              <ul className="space-y-2 text-sm">
                {bought.map((b) => (
                  <li key={`${b.nameBn}-${b.variantLabel}`} className="flex justify-between gap-3">
                    <span>{b.nameBn} <span className="text-gray-500">{b.variantLabel} × {b._sum.quantity}</span></span>
                    <span className="font-medium">{tk(b._sum.lineTotal ?? 0)}</span>
                  </li>
                ))}
              </ul>
            </Card>
          )}
        </div>
      </div>
    </>
  );
}

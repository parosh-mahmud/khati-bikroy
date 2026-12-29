import Link from "next/link";
import { notFound } from "next/navigation";
import { deleteOrder } from "@/app/admin/actions";
import { btnGhost, btnPrimary, Card, PageTitle, PaymentBadge, StatusBadge } from "@/components/admin/AdminUI";
import { ConfirmSubmit, OrderStatusForm, PaymentForm } from "@/components/admin/ClientBits";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatDate } from "@/lib/format";
import { areaLabel, orderDue, sourceLabel, type OrderSource } from "@/lib/site";

const tk = (n: number) => `৳${n.toLocaleString("en-IN")}`;

export default async function AdminOrderPage(props: PageProps<"/admin/orders/[id]">) {
  await requireAdmin();
  const { id } = await props.params;
  const order = await db.order.findUnique({
    where: { id },
    include: { items: { include: { product: { select: { slug: true } } } } },
  });
  if (!order) notFound();

  const waPhone = `88${order.phone}`;

  return (
    <>
      <Link href="/admin/orders" className="text-sm text-gray-500 hover:text-paddy">← Orders</Link>
      <PageTitle title={`Order ${order.orderNo}`}>
        <div className="flex flex-wrap items-center gap-3">
          <StatusBadge status={order.status} />
          <PaymentBadge order={order} />
          <Link href={`/admin/orders/${order.id}/invoice`} className={btnPrimary}>Invoice</Link>
        </div>
      </PageTitle>

      <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
        <div className="space-y-6">
          <Card>
            <h2 className="mb-3 font-semibold">Items</h2>
            <table className="w-full text-sm">
              <tbody className="divide-y divide-gray-100">
                {order.items.map((it) => (
                  <tr key={it.id}>
                    <td className="py-2.5">
                      {it.product ? (
                        <Link href={`/product/${it.product.slug}`} target="_blank" className="font-medium hover:text-paddy">{it.nameBn}</Link>
                      ) : (
                        <span className="font-medium">{it.nameBn}</span>
                      )}
                      <p className="text-xs text-gray-500">{[it.nameEn, it.variantLabel].filter(Boolean).join(" · ")}</p>
                    </td>
                    <td className="py-2.5 text-gray-500">{tk(it.unitPrice)} × {it.quantity}</td>
                    <td className="py-2.5 text-right font-medium">{tk(it.lineTotal)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <dl className="mt-4 space-y-1 border-t border-gray-100 pt-4 text-sm">
              <div className="flex justify-between"><dt className="text-gray-500">Subtotal</dt><dd>{tk(order.subtotal)}</dd></div>
              <div className="flex justify-between"><dt className="text-gray-500">Delivery</dt><dd>{order.deliveryCharge ? tk(order.deliveryCharge) : "Free"}</dd></div>
              {order.discount > 0 && <div className="flex justify-between"><dt className="text-gray-500">Discount</dt><dd>−{tk(order.discount)}</dd></div>}
              <div className="flex justify-between text-base font-bold"><dt>Total</dt><dd>{tk(order.total)}</dd></div>
              <div className="flex justify-between"><dt className="text-gray-500">Paid</dt><dd>{tk(order.paidAmount)}</dd></div>
              <div className="flex justify-between font-semibold"><dt>Due</dt><dd>{tk(orderDue(order))}</dd></div>
            </dl>
          </Card>

          <Card>
            <h2 className="mb-3 font-semibold">Customer</h2>
            <dl className="grid gap-3 text-sm sm:grid-cols-2">
              <div><dt className="text-xs text-gray-500">Name</dt><dd className="font-medium">{order.customerId ? <Link href={`/admin/customers/${order.customerId}`} className="text-paddy">{order.customerName}</Link> : order.customerName}</dd></div>
              <div>
                <dt className="text-xs text-gray-500">Phone</dt>
                <dd className="flex gap-5 font-medium max-md:[&_a]:py-2">
                  <a href={`tel:${order.phone}`} className="text-paddy">{order.phone}</a>
                  <a href={`https://wa.me/${waPhone}`} target="_blank" rel="noopener noreferrer" className="text-green-600">WhatsApp</a>
                </dd>
              </div>
              <div className="sm:col-span-2"><dt className="text-xs text-gray-500">Address</dt><dd>{order.address}</dd></div>
              <div><dt className="text-xs text-gray-500">Area</dt><dd>{areaLabel(order.area)}</dd></div>
              <div><dt className="text-xs text-gray-500">Placed</dt><dd>{formatDate(order.createdAt)}</dd></div>
              <div>
                <dt className="text-xs text-gray-500">Source</dt>
                <dd>
                  {sourceLabel[order.source as OrderSource] ?? order.source}
                  {order.createdBy && <span className="text-gray-500"> · added by {order.createdBy}</span>}
                </dd>
              </div>
              {order.note && <div className="sm:col-span-2"><dt className="text-xs text-gray-500">Customer note</dt><dd>{order.note}</dd></div>}
            </dl>
          </Card>
        </div>

        <div className="space-y-6 self-start">
          <Card>
            <h2 className="mb-3 font-semibold">Payment</h2>
            <PaymentForm id={order.id} total={order.total} paidAmount={order.paidAmount} paymentMethod={order.paymentMethod} />
          </Card>
          <Card>
            <h2 className="mb-3 font-semibold">Update</h2>
            <OrderStatusForm id={order.id} status={order.status} adminNote={order.adminNote} />
            <p className="mt-3 text-xs text-gray-500">Cancelling returns the items to stock.</p>
          </Card>
          <Card>
            <h2 className="mb-1 font-semibold">Delete order</h2>
            <p className="mb-3 text-xs text-gray-500">
              For test or wrong orders. It disappears from every list and total. If a customer changed their mind, use Cancelled instead to keep the record.
            </p>
            <form action={deleteOrder}>
              <input type="hidden" name="id" value={order.id} />
              <ConfirmSubmit className={`${btnGhost} text-clay`} message={`Delete order ${order.orderNo} (${order.customerName}, ৳${order.total.toLocaleString("en-IN")})? This can't be undone.`}>
                Delete order
              </ConfirmSubmit>
            </form>
          </Card>
        </div>
      </div>
    </>
  );
}

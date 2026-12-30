import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { btnGhost } from "@/components/admin/AdminUI";
import { PrintButton } from "@/components/admin/ClientBits";
import { Logo } from "@/components/shop/Misc";
import type { Prisma } from "@/generated/prisma/client";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatDate } from "@/lib/format";
import { areaLabel, orderDue, paymentMethodLabel, site, sourceLabel, type OrderSource, type PaymentMethod } from "@/lib/site";

export async function generateMetadata(props: PageProps<"/admin/orders/[id]/invoice">): Promise<Metadata> {
  await requireAdmin();
  const { id } = await props.params;
  const order = await db.order.findUnique({ where: { id }, select: { orderNo: true } });
  return { title: `Invoice ${order?.orderNo ?? ""}` }; // also the suggested PDF file name
}

type Order = Prisma.OrderGetPayload<{ include: { items: true } }>;

const tk = (n: number) => `৳${n.toLocaleString("en-IN")}`;

/** Printable A4 sheet: customer copy on top, office copy below, with a cut line. */
export default async function InvoicePage(props: PageProps<"/admin/orders/[id]/invoice">) {
  await requireAdmin();
  const { id } = await props.params;
  const order = await db.order.findUnique({ where: { id }, include: { items: true } });
  if (!order) notFound();

  return (
    <>
      <style>{"@page { size: A4; margin: 8mm; }"}</style>
      <div className="mx-auto mb-4 flex max-w-[194mm] flex-wrap items-center justify-between gap-3 print:hidden">
        <Link href={`/admin/orders/${order.id}`} className="text-sm text-gray-500 hover:text-paddy">← Order {order.orderNo}</Link>
        <div className="flex gap-2">
          <Link href="/admin/orders/new" className={btnGhost}>+ New order</Link>
          <PrintButton />
        </div>
      </div>

      <div className="mx-auto max-w-[194mm] bg-white text-black shadow-sm print:max-w-none print:shadow-none">
        <Copy order={order} office={false} />
        <p className="border-t border-dashed border-gray-400 text-center text-[10px] leading-4 text-gray-500" aria-hidden="true">✂</p>
        <Copy order={order} office />
      </div>
    </>
  );
}

function Copy({ order, office }: { order: Order; office: boolean }) {
  return (
    // Two copies fill one A4 page. A long order moves the office copy to page 2.
    <section className="flex min-h-[136mm] break-inside-avoid flex-col p-5 text-xs print:px-0 print:py-2">
      <header className="flex items-start justify-between gap-4 border-b-2 border-paddy pb-2">
        <div>
          <Logo href="/admin" />
          <p className="mt-1 text-gray-600">{site.domain} · {site.phone}</p>
        </div>
        <div className="text-right">
          <p className="inline-block rounded border border-black px-2 py-0.5 font-semibold">
            {office ? "অফিস কপি · Office copy" : "গ্রাহক কপি · Customer copy"}
          </p>
          <p className="mt-1 text-base font-bold">Invoice {order.orderNo}</p>
          <p className="text-gray-600">{formatDate(order.createdAt)}</p>
          {order.status === "CANCELLED" && <p className="font-bold text-red-700">CANCELLED · বাতিল</p>}
        </div>
      </header>

      <div className="grid grid-cols-2 gap-4 py-2">
        <div className="min-w-0 break-words">
          <p className="text-gray-600">Deliver to · প্রাপক</p>
          <p className="text-sm font-semibold">{order.customerName}</p>
          <p className="text-sm font-semibold">{order.phone}</p>
          <p>{order.address}</p>
          <p>{areaLabel(order.area)}</p>
        </div>
        <div className="min-w-0 break-words">
          {order.note && <p><span className="text-gray-600">Customer note:</span> {order.note}</p>}
          {office && (
            <>
              <p><span className="text-gray-600">Source:</span> {sourceLabel[order.source as OrderSource] ?? order.source}</p>
              {order.createdBy && <p><span className="text-gray-600">Added by:</span> {order.createdBy}</p>}
              {order.adminNote && <p><span className="text-gray-600">Internal note:</span> {order.adminNote}</p>}
            </>
          )}
        </div>
      </div>

      <table className="w-full">
        <thead>
          <tr className="border-y border-gray-400 text-left">
            <th className="py-1 font-semibold">Product · পণ্য</th>
            <th className="py-1 text-right font-semibold">Price</th>
            <th className="py-1 text-right font-semibold">Qty</th>
            <th className="py-1 text-right font-semibold">Amount</th>
          </tr>
        </thead>
        <tbody>
          {order.items.map((it) => (
            <tr key={it.id} className="border-b border-gray-200">
              <td className="py-1">{it.nameBn} <span className="text-gray-600">{[it.nameEn, it.variantLabel].filter(Boolean).join(" · ")}</span></td>
              <td className="py-1 text-right">{tk(it.unitPrice)}</td>
              <td className="py-1 text-right">{it.quantity}</td>
              <td className="py-1 text-right">{tk(it.lineTotal)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <dl className="ml-auto mt-2 w-56 space-y-0.5">
        <div className="flex justify-between"><dt>Subtotal</dt><dd>{tk(order.subtotal)}</dd></div>
        <div className="flex justify-between"><dt>Delivery</dt><dd>{order.deliveryCharge ? tk(order.deliveryCharge) : "Free"}</dd></div>
        {order.discount > 0 && <div className="flex justify-between"><dt>Discount</dt><dd>−{tk(order.discount)}</dd></div>}
        <div className="flex justify-between border-t border-black pt-1 font-semibold"><dt>Total</dt><dd>{tk(order.total)}</dd></div>
        {order.paidAmount > 0 && (
          <div className="flex justify-between">
            <dt>Paid ({paymentMethodLabel[order.paymentMethod as PaymentMethod] ?? order.paymentMethod})</dt>
            <dd>−{tk(order.paidAmount)}</dd>
          </div>
        )}
        <div className="flex justify-between border-t border-black pt-1 text-sm font-bold">
          {orderDue(order) > 0 ? <><dt>Due · বাকি</dt><dd>{tk(orderDue(order))}</dd></> : order.status !== "CANCELLED" && <dt>PAID · পরিশোধিত</dt>}
        </div>
      </dl>

      <footer className="mt-auto flex items-end justify-between gap-6 pt-8">
        {office ? (
          <>
            <p className="w-44 border-t border-black pt-1 text-center">Customer signature</p>
            <p className="w-44 border-t border-black pt-1 text-center">Delivered by</p>
          </>
        ) : (
          <>
            <p>ধন্যবাদ! যেকোনো প্রয়োজনে কল করুন: {site.phone}</p>
            <p className="w-44 border-t border-black pt-1 text-center">Authorised signature</p>
          </>
        )}
      </footer>
    </section>
  );
}

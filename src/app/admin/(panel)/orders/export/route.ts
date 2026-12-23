import type { NextRequest } from "next/server";
import writeExcelFile, { type Cell, type Row } from "write-excel-file/universal";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { dhakaToday, formatDate } from "@/lib/format";
import { describeOrderFilters, parseOrderFilters } from "@/lib/order-filters";
import { emptyAmount, addSize, formatAmount, summarizeProducts } from "@/lib/order-summary";
import { areaLabel, orderDue, paymentLabel, paymentMethodLabel, paymentStatus, sourceLabel, statusLabel, type OrderSource, type OrderStatus, type PaymentMethod } from "@/lib/site";

const head = (...labels: string[]): Row => labels.map((value) => ({ value, fontWeight: "bold", backgroundColor: "#DCECCF", wrap: true }));
const bold = (value: string | number): Cell => ({ value, fontWeight: "bold" });
/** Blank instead of 0, so columns are easy to scan. */
const some = (n: number): Cell => n || null;
const widths = (...w: number[]) => w.map((width) => ({ width }));

/** GET /admin/orders/export: matching orders as an Excel file with summary, orders and items sheets. */
export async function GET(request: NextRequest) {
  await requireAdmin();
  const { filters, where } = parseOrderFilters(Object.fromEntries(request.nextUrl.searchParams));
  const orders = await db.order.findMany({
    where,
    orderBy: { createdAt: "desc" },
    include: { items: { include: { product: { select: { sortOrder: true } } } } },
  });
  const active = orders.filter((o) => o.status !== "CANCELLED");
  const sum = (pick: (o: (typeof orders)[number]) => number) => active.reduce((s, o) => s + pick(o), 0);
  const products = summarizeProducts(orders);

  const summary: Row[] = [
    [bold("KhatiBikroy orders summary")],
    [`${describeOrderFilters(filters)}. Downloaded ${formatDate(new Date())}`],
    [],
    ["Orders", active.length],
    ["Cancelled (not counted)", orders.length - active.length],
    ["Product sales (৳)", sum((o) => o.subtotal)],
    ["Delivery charges (৳)", sum((o) => o.deliveryCharge)],
    ["Discounts (৳)", sum((o) => o.discount)],
    [bold("Total (৳)"), bold(sum((o) => o.total))],
    ["Paid (৳)", sum((o) => o.paidAmount)],
    ["Due (৳)", sum(orderDue)],
    [],
    head("Product", "English name", "Still to buy", "Not confirmed yet", "Total kg", "Total litre", "Total pieces", "Other sizes", "Orders", "Sales (৳)"),
    ...products.map((p): Row => [
      p.nameBn,
      p.nameEn,
      bold(formatAmount(p.toBuy) || "-"),
      formatAmount(p.waiting) || "-",
      some(p.total.g / 1000),
      some(p.total.ml / 1000),
      some(p.total.pcs),
      formatAmount({ ...emptyAmount(), other: p.total.other }) || null,
      p.orders.size,
      p.sales,
    ]),
  ];

  const orderRows: Row[] = [
    head("Order no", "Date", "Source", "Status", "Customer", "Phone", "Address", "Area", "Products", "Subtotal", "Delivery", "Discount", "Total", "Paid", "Due", "Payment", "Method", "Customer note", "Internal note"),
    ...orders.map((o): Row => [
      o.orderNo,
      formatDate(o.createdAt),
      sourceLabel[o.source as OrderSource] ?? o.source,
      statusLabel[o.status as OrderStatus]?.en ?? o.status,
      o.customerName,
      o.phone,
      o.address,
      areaLabel(o.area),
      o.items.map((it) => `${it.nameBn} (${it.variantLabel}) × ${it.quantity}`).join(", "),
      o.subtotal,
      o.deliveryCharge,
      o.discount,
      o.total,
      o.paidAmount,
      orderDue(o),
      paymentLabel[paymentStatus(o)].en,
      o.paidAmount > 0 ? (paymentMethodLabel[o.paymentMethod as PaymentMethod] ?? o.paymentMethod) : null,
      o.note,
      o.adminNote,
    ]),
  ];

  const itemRows: Row[] = [
    head("Order no", "Date", "Status", "Customer", "Phone", "Area", "Product", "English name", "Size", "Quantity", "Kg", "Litre", "Pieces", "Unit price", "Line total"),
    ...orders.flatMap((o) =>
      o.items.map((it): Row => {
        const amount = emptyAmount();
        addSize(amount, it.variantLabel, it.quantity);
        return [
          o.orderNo,
          formatDate(o.createdAt),
          statusLabel[o.status as OrderStatus]?.en ?? o.status,
          o.customerName,
          o.phone,
          areaLabel(o.area),
          it.nameBn,
          it.nameEn,
          it.variantLabel,
          it.quantity,
          some(amount.g / 1000),
          some(amount.ml / 1000),
          some(amount.pcs),
          it.unitPrice,
          it.lineTotal,
        ];
      }),
    ),
  ];

  const file = await writeExcelFile([
    { sheet: "Summary", data: summary, columns: widths(28, 26, 20, 20, 11, 11, 13, 20, 10, 12) },
    { sheet: "Orders", data: orderRows, stickyRowsCount: 1, columns: widths(15, 19, 12, 12, 20, 14, 36, 16, 44, 10, 10, 10, 10, 10, 10, 12, 10, 26, 26) },
    { sheet: "Items", data: itemRows, stickyRowsCount: 1, columns: widths(15, 19, 12, 20, 14, 16, 22, 24, 12, 10, 9, 9, 9, 11, 11) },
  ]).toBlob();

  return new Response(file, {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="orders-${dhakaToday()}.xlsx"`,
      "Cache-Control": "private, no-store",
    },
  });
}

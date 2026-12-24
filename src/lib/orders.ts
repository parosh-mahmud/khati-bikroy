import { z } from "zod";
import { db } from "@/lib/db";
import { normalizePhone } from "@/lib/format";
import { delivery, FREE_SHIPPING_THRESHOLD, MANUAL_ORDER_SOURCES, PAYMENT_METHODS } from "@/lib/site";

export const orderInputSchema = z.object({
  name: z.string().trim().min(2, "নাম লিখুন").max(80),
  phone: z
    .string()
    .trim()
    .transform((v, ctx) => {
      const p = normalizePhone(v);
      if (!p) {
        ctx.addIssue({ code: "custom", message: "সঠিক মোবাইল নম্বর দিন (01XXXXXXXXX)" });
        return z.NEVER;
      }
      return p;
    }),
  address: z.string().trim().min(8, "পূর্ণ ঠিকানা লিখুন").max(300),
  area: z.enum(["INSIDE_JASHORE", "OUTSIDE_JASHORE"]),
  note: z.string().trim().max(300).optional().or(z.literal("")),
  items: z
    .array(
      z.object({
        variantId: z.string().min(1),
        quantity: z.number().int().min(1).max(50),
      }),
    )
    .min(1, "কার্ট খালি"),
});

/** Extra fields only an admin may set, for orders taken by phone, WhatsApp, etc. */
export const manualOrderSchema = z.object({
  source: z.enum(MANUAL_ORDER_SOURCES),
  status: z.enum(["PENDING", "CONFIRMED"]),
  discount: z.number().int().min(0),
  deliveryCharge: z.number().int().min(0).max(100_000).optional(), // unset = standard charge
  paidAmount: z.number().int().min(0),
  paymentMethod: z.enum(PAYMENT_METHODS),
});

type ManualOrder = z.output<typeof manualOrderSchema> & { createdBy: string };

export type OrderInput = z.input<typeof orderInputSchema>;

export class OrderError extends Error {}

export function calcDelivery(subtotal: number, area: keyof typeof delivery) {
  return subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : delivery[area].charge;
}

function makeOrderNo() {
  const d = new Date();
  const ymd = `${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `KB${ymd}${rand}`;
}

/**
 * Creates an order. Prices are always re-read from the database —
 * never trusted from the client. `manual` must only come from an
 * authenticated admin action.
 */
export async function createOrder(raw: unknown, manual?: ManualOrder) {
  const input = orderInputSchema.parse(raw);

  // merge duplicate variant lines
  const qtyByVariant = new Map<string, number>();
  for (const it of input.items) {
    qtyByVariant.set(it.variantId, (qtyByVariant.get(it.variantId) ?? 0) + it.quantity);
  }

  return db.$transaction(async (tx) => {
    const variants = await tx.productVariant.findMany({
      where: { id: { in: [...qtyByVariant.keys()] } },
      include: { product: { include: { category: { include: { parent: true } } } } },
    });

    if (variants.length !== qtyByVariant.size) {
      throw new OrderError("কিছু পণ্য আর পাওয়া যাচ্ছে না। কার্ট আপডেট করুন।");
    }

    const lines = variants.map((v) => {
      const quantity = qtyByVariant.get(v.id)!;
      if (!v.product.isActive || !v.product.category.isActive || v.product.category.parent?.isActive === false) {
        throw new OrderError(`${v.product.nameBn} এখন বিক্রি হচ্ছে না।`);
      }
      if (v.stock < quantity) {
        throw new OrderError(`${v.product.nameBn} (${v.label}) — স্টকে আছে মাত্র ${v.stock}টি।`);
      }
      return {
        productId: v.productId,
        variantId: v.id,
        nameBn: v.product.nameBn,
        nameEn: v.product.nameEn,
        variantLabel: v.label,
        unitPrice: v.price,
        quantity,
        lineTotal: v.price * quantity,
      };
    });

    const subtotal = lines.reduce((s, l) => s + l.lineTotal, 0);
    const deliveryCharge = manual?.deliveryCharge ?? calcDelivery(subtotal, input.area);
    const discount = manual?.discount ?? 0;
    if (discount > subtotal) throw new OrderError("ছাড় পণ্যের দামের চেয়ে বেশি হতে পারে না।");

    const total = subtotal + deliveryCharge - discount;
    const paidAmount = manual?.paidAmount ?? 0;
    if (paidAmount > total) throw new OrderError(`পরিশোধিত টাকা মোট ৳${total} এর বেশি হতে পারে না।`);

    for (const l of lines) {
      await tx.productVariant.update({
        where: { id: l.variantId },
        data: { stock: { decrement: l.quantity } },
      });
    }

    let orderNo = makeOrderNo();
    while (await tx.order.findUnique({ where: { orderNo }, select: { id: true } })) {
      orderNo = makeOrderNo();
    }

    // An admin's order refreshes the saved details. A website order only adds
    // new customers: anyone can type any phone number there.
    const details = { name: input.name, address: input.address, area: input.area };
    const customer = await tx.customer.upsert({
      where: { phone: input.phone },
      update: manual ? details : {},
      create: { phone: input.phone, ...details },
      select: { id: true },
    });

    return tx.order.create({
      data: {
        orderNo,
        customerId: customer.id,
        customerName: input.name,
        phone: input.phone,
        address: input.address,
        area: input.area,
        note: input.note || null,
        subtotal,
        deliveryCharge,
        discount,
        total,
        paidAmount,
        paymentMethod: manual?.paymentMethod,
        source: manual?.source,
        status: manual?.status,
        createdBy: manual?.createdBy,
        items: { create: lines },
      },
      include: { items: true },
    });
  });
}

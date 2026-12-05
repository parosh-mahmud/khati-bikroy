import type { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { normalizePhone } from "@/lib/format";

/** GET /api/orders/track?orderNo=KB...&phone=01... — both must match. */
export async function GET(request: NextRequest) {
  const sp = request.nextUrl.searchParams;
  const orderNo = (sp.get("orderNo") ?? "").trim().toUpperCase();
  const phone = normalizePhone(sp.get("phone") ?? "");

  if (!orderNo || !phone) {
    return Response.json({ error: "অর্ডার নম্বর ও মোবাইল নম্বর দিন" }, { status: 400 });
  }

  const order = await db.order.findFirst({
    where: { orderNo, phone },
    select: {
      orderNo: true,
      status: true,
      customerName: true,
      subtotal: true,
      deliveryCharge: true,
      total: true,
      createdAt: true,
      updatedAt: true,
      items: { select: { nameBn: true, variantLabel: true, quantity: true, lineTotal: true } },
    },
  });

  if (!order) return Response.json({ error: "অর্ডার পাওয়া যায়নি" }, { status: 404 });
  return Response.json({ order });
}

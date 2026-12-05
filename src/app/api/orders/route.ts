import { revalidateTag } from "next/cache";
import { ZodError } from "zod";
import { createOrder, OrderError } from "@/lib/orders";

/** POST /api/orders — place a cash-on-delivery order. */
export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON" }, { status: 400 });
  }

  try {
    const order = await createOrder(body);
    revalidateTag("catalog", "max"); // stock changed
    return Response.json(
      { order: { orderNo: order.orderNo, total: order.total, phone: order.phone } },
      { status: 201 },
    );
  } catch (err) {
    if (err instanceof ZodError) {
      const fieldErrors: Record<string, string> = {};
      for (const issue of err.issues) {
        const key = String(issue.path[0] ?? "form");
        fieldErrors[key] ??= issue.message;
      }
      return Response.json({ error: "তথ্য সঠিক নয়", fieldErrors }, { status: 422 });
    }
    if (err instanceof OrderError) {
      return Response.json({ error: err.message }, { status: 409 });
    }
    console.error("Order failed", err);
    return Response.json({ error: "অর্ডার করা যায়নি, আবার চেষ্টা করুন।" }, { status: 500 });
  }
}

import { z } from "zod";
import { db } from "@/lib/db";

const schema = z.object({ email: z.email() });

export async function POST(request: Request) {
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return Response.json({ error: "সঠিক ইমেইল দিন" }, { status: 422 });
  }
  const email = parsed.data.email.toLowerCase();
  await db.subscriber.upsert({ where: { email }, update: {}, create: { email } });
  return Response.json({ ok: true });
}

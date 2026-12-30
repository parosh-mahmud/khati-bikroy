import { randomBytes } from "node:crypto";
import { imageSize } from "image-size";
import { Prisma } from "@/generated/prisma/client";
import { db } from "@/lib/db";
import { MAX_REVIEW_PHOTO_BYTES, MAX_REVIEW_PHOTOS, reviewSchema } from "@/lib/reviews";

const HOUR = 60 * 60 * 1000;
const fail = (error: string, status: number) => Response.json({ error }, { status });

/** The form always sends JPEGs, so nothing else is accepted. */
function isJpeg(data: Uint8Array) {
  try {
    return imageSize(data).type === "jpg";
  } catch {
    return false;
  }
}

/**
 * POST /api/reviews (multipart: productId, name, phone, rating, body, photos)
 * Saves a review, with its photos, for an admin to approve.
 */
export async function POST(request: Request) {
  const form = await request.formData().catch(() => null);
  if (!form) return fail("তথ্য পাঠানো যায়নি, আবার চেষ্টা করুন।", 400);
  if (form.get("website")) return Response.json({ ok: true }, { status: 201 }); // hidden field: only bots fill it

  const parsed = reviewSchema.safeParse(Object.fromEntries(["productId", "name", "phone", "rating", "body"].map((k) => [k, form.get(k) ?? ""])));
  if (!parsed.success) return fail(parsed.error.issues[0].message, 422);
  const review = parsed.data;

  const files = form.getAll("photos").filter((f): f is File => f instanceof File && f.size > 0);
  if (files.length > MAX_REVIEW_PHOTOS) return fail("সর্বোচ্চ ৩টি ছবি দেওয়া যাবে", 422);
  if (files.some((f) => f.size > MAX_REVIEW_PHOTO_BYTES)) return fail("ছবি অনেক বড়, ছোট ছবি দিন", 413);
  const photos = await Promise.all(files.map(async (f) => new Uint8Array(await f.arrayBuffer())));
  if (!photos.every(isJpeg)) return fail("এই ছবিটি পড়া যাচ্ছে না, অন্য ছবি দিন", 415);

  const since = (ms: number) => ({ createdAt: { gte: new Date(Date.now() - ms) } });
  const [product, already, today, lastHour] = await Promise.all([
    db.product.count({ where: { id: review.productId, isActive: true } }),
    db.review.count({ where: { productId: review.productId, phone: review.phone } }),
    db.review.count({ where: { phone: review.phone, ...since(24 * HOUR) } }),
    db.review.count({ where: since(HOUR) }), // stops a flood that uses made-up numbers
  ]);
  if (!product) return fail("পণ্যটি পাওয়া যায়নি", 404);
  if (already) return fail("এই নম্বর থেকে এই পণ্যের রিভিউ আগেই দেওয়া হয়েছে", 409);
  if (today >= 10 || lastHour >= 60) return fail("এখন আর রিভিউ নেওয়া যাচ্ছে না, পরে চেষ্টা করুন।", 429);

  const names = photos.map(() => `${Date.now()}-${randomBytes(6).toString("hex")}.jpg`);
  try {
    await db.$transaction([
      db.review.create({ data: { ...review, images: names.map((n) => `/uploads/${n}`) } }),
      ...photos.map((data, i) => db.uploadedImage.create({ data: { name: names[i], contentType: "image/jpeg", data } })),
    ]);
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
      return fail("এই নম্বর থেকে এই পণ্যের রিভিউ আগেই দেওয়া হয়েছে", 409);
    }
    console.error("Review failed", err);
    return fail("রিভিউ পাঠানো যায়নি, আবার চেষ্টা করুন।", 500);
  }
  return Response.json({ ok: true }, { status: 201 });
}

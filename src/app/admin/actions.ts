"use server";

import { timingSafeEqual } from "node:crypto";
import bcrypt from "bcryptjs";
import { refresh, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { clearSessionCookie, requireAdmin, setSessionCookie } from "@/lib/auth";
import { db } from "@/lib/db";
import { toLatinDigits } from "@/lib/format";
import { createOrder, manualOrderSchema, OrderError, type OrderInput } from "@/lib/orders";
import { OPEN_STATUSES } from "@/lib/order-summary";
import { descriptionToHtml } from "@/lib/rich-text";
import { ORDER_STATUSES, PAYMENT_METHODS, site } from "@/lib/site";
import { removeUnusedUpload, uploadExists } from "@/lib/uploads";

export type ActionState = { error?: string; ok?: boolean } | undefined;

const DUMMY_HASH = bcrypt.hashSync("not-a-real-password", 10);

/* ---------------- Auth ---------------- */

export async function login(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const next = String(formData.get("next") ?? "/admin");

  let admin = await envAdminLogin(email, password);
  if (!admin) {
    const user = await db.adminUser.findUnique({ where: { email } });
    // always run bcrypt to keep timing similar for unknown emails
    const ok = await bcrypt.compare(password, user?.passwordHash ?? DUMMY_HASH);
    if (user && ok) admin = user;
  }
  if (!admin) return { error: "ইমেইল বা পাসওয়ার্ড ভুল" };
  if (!admin.isActive) return { error: "এই অ্যাকাউন্টটি বন্ধ করা হয়েছে" };

  await db.adminUser.update({ where: { id: admin.id }, data: { lastLoginAt: new Date() } });
  await setSessionCookie({ sub: admin.id, email: admin.email, name: admin.name, v: admin.sessionVersion });
  redirect(next.startsWith("/admin") ? next : "/admin");
}

/** Env values pasted with surrounding quotes or spaces (e.g. copied from .env). */
const envValue = (v: string | undefined) => v?.trim().replace(/^(["'])(.*)\1$/, "$2").trim();

/**
 * ADMIN_EMAIL / ADMIN_PASSWORD from the host's env vars always sign in as an
 * active super admin, and become that admin's stored password. So the first login creates the admin
 * on a fresh database, and changing the password in Vercel (then
 * redeploying) resets it. Anyone who can read the env vars can already
 * reach the database, so this grants nothing new.
 */
async function envAdminLogin(email: string, password: string) {
  const envEmail = envValue(process.env.ADMIN_EMAIL)?.toLowerCase();
  const envPassword = envValue(process.env.ADMIN_PASSWORD);
  if (!envEmail || !envPassword || email !== envEmail) return null;
  if (envPassword.length < 8) {
    console.warn("Admin login: ADMIN_PASSWORD is shorter than 8 characters, so it is ignored.");
    return null;
  }
  if (!safeEqual(password.trim(), envPassword)) return null;

  const existing = await db.adminUser.findUnique({ where: { email } });
  const owner = { role: "SUPER_ADMIN", isActive: true };
  if (existing && (await bcrypt.compare(envPassword, existing.passwordHash))) {
    return existing.role === owner.role && existing.isActive ? existing : db.adminUser.update({ where: { email }, data: owner });
  }
  const passwordHash = await bcrypt.hash(envPassword, 10);
  return db.adminUser.upsert({ where: { email }, update: { ...owner, passwordHash }, create: { email, name: "Admin", ...owner, passwordHash } });
}

function safeEqual(a: string, b: string) {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

export async function logout() {
  await clearSessionCookie();
  redirect("/admin/login");
}

/* ---------------- Products ---------------- */

const productSchema = z.object({
  id: z.string().optional(),
  nameBn: z.string().trim().min(1, "বাংলা নাম দিন"),
  nameEn: z.string().trim(), // optional: "" when left empty
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Slug: lowercase letters, numbers and dashes only"),
  categoryId: z.string().min(1, "ক্যাটাগরি বাছুন"),
  summaryBn: z.string().max(10_000, "Short summary is too long").optional(),
  brand: z.string().trim().max(60, "Brand is too long").optional(),
  descriptionBn: z.string().max(50_000, "Description is too long").optional(),
  art: z.string().default("jar"),
  artColor: z.string().regex(/^#[0-9a-fA-F]{6}$/).default("#C4532E"),
  isFeatured: z.boolean(),
  isActive: z.boolean(),
  sortOrder: z.coerce.number().int().default(0),
  variants: z
    .array(
      z.object({
        id: z.string().optional(),
        label: z.string().trim().min(1, "Enter every size, like 250 গ্রাম or 1 লিটার"),
        price: z.coerce.number().int().positive("Every size needs a price above 0"),
        comparePrice: z.coerce.number().int().positive().nullable().optional(),
        stock: z.coerce.number().int().min(0),
      }),
    )
    .min(1, "অন্তত একটি সাইজ/দাম দিন")
    .refine((list) => new Set(list.map((v) => v.label)).size === list.length, "The same size is added twice"),
  images: z.array(z.object({ url: z.string().min(1), alt: z.string().optional() })),
});

export type ProductPayload = z.input<typeof productSchema>;

export async function saveProduct(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();

  let parsed;
  try {
    parsed = productSchema.safeParse(JSON.parse(String(formData.get("payload"))));
  } catch {
    return { error: "Invalid form data" };
  }
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Invalid data" };
  const { id, variants, images, ...data } = parsed.data;
  const clean = {
    ...data,
    summaryBn: descriptionToHtml(data.summaryBn) || null,
    brand: data.brand || site.nameEn,
    descriptionBn: descriptionToHtml(data.descriptionBn) || null,
  };

  const slugTaken = await db.product.findFirst({ where: { slug: clean.slug, NOT: id ? { id } : undefined } });
  if (slugTaken) return { error: "এই slug আগে থেকেই আছে" };

  const variantRows = variants.map((v, i) => ({
    label: v.label,
    price: v.price,
    comparePrice: v.comparePrice ?? null,
    stock: v.stock,
    sortOrder: i,
  }));
  const imageRows = images.map((img, i) => ({ url: img.url, alt: img.alt || null, sortOrder: i }));

  if (id) {
    await db.$transaction(async (tx) => {
      await tx.product.update({ where: { id }, data: clean });
      const keepIds = variants.filter((v) => v.id).map((v) => v.id!);
      await tx.productVariant.deleteMany({ where: { productId: id, id: { notIn: keepIds } } });
      for (const [i, v] of variants.entries()) {
        if (v.id) await tx.productVariant.update({ where: { id: v.id }, data: variantRows[i] });
        else await tx.productVariant.create({ data: { ...variantRows[i], productId: id } });
      }
      await tx.productImage.deleteMany({ where: { productId: id } });
      if (imageRows.length) {
        await tx.productImage.createMany({ data: imageRows.map((r) => ({ ...r, productId: id })) });
      }
    });
  } else {
    await db.product.create({
      data: { ...clean, variants: { create: variantRows }, images: { create: imageRows } },
    });
  }

  updateTag("catalog");
  redirect("/admin/products");
}

export async function deleteProduct(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id"));
  const hasOrders = await db.orderItem.count({ where: { productId: id } });
  if (hasOrders) {
    // keep order history intact — just hide it from the store
    await db.product.update({ where: { id }, data: { isActive: false } });
  } else {
    const reviews = await db.review.findMany({ where: { productId: id }, select: { images: true } });
    await db.product.delete({ where: { id } }); // its reviews go with it
    for (const url of reviews.flatMap((r) => r.images)) await removeUnusedUpload(url);
  }
  updateTag("catalog");
  redirect("/admin/products");
}

/* ---------------- Categories ---------------- */

const categorySchema = z.object({
  id: z.string().optional(),
  nameBn: z.string().trim().min(1),
  nameEn: z.string().trim().min(1),
  slug: z.string().trim().toLowerCase().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/),
  parentId: z.string().optional(),
  taglineBn: z.string().trim().optional(),
  imageUrl: z.string().optional(),
  art: z.string().default("jar"),
  sortOrder: z.coerce.number().int().default(0),
  isActive: z.boolean(),
  inMenu: z.boolean(),
});

export async function saveCategory(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  const parsed = categorySchema.safeParse({
    id: formData.get("id") || undefined,
    nameBn: formData.get("nameBn"),
    nameEn: formData.get("nameEn"),
    slug: formData.get("slug"),
    parentId: formData.get("parentId") || undefined,
    taglineBn: formData.get("taglineBn") || undefined,
    imageUrl: formData.get("imageUrl") || undefined,
    art: formData.get("art") || "jar",
    sortOrder: formData.get("sortOrder") || 0,
    isActive: formData.get("isActive") === "on",
    inMenu: formData.get("inMenu") === "on",
  });
  if (!parsed.success) return { error: "সব তথ্য ঠিকমতো দিন (slug: a-z, 0-9, -)" };
  const { id, ...data } = parsed.data;

  const slugTaken = await db.category.findFirst({ where: { slug: data.slug, NOT: id ? { id } : undefined } });
  if (slugTaken) return { error: "এই slug আগে থেকেই আছে" };

  if (data.parentId) {
    const parent = await db.category.findUnique({ where: { id: data.parentId } });
    if (!parent || parent.parentId || parent.id === id) return { error: "সঠিক মূল ক্যাটাগরি বাছুন" };
    const children = id ? await db.category.count({ where: { parentId: id } }) : 0;
    if (children > 0) return { error: `এর নিজের ${children}টি সাবক্যাটাগরি আছে — আগে সেগুলো সরান` };
  }

  if (data.imageUrl && !(await uploadExists(data.imageUrl))) return { error: "That picture is no longer available. Upload it again." };

  const row = { ...data, parentId: data.parentId ?? null, taglineBn: data.taglineBn ?? null, imageUrl: data.imageUrl ?? null };
  if (id) {
    const old = await db.category.findUnique({ where: { id }, select: { imageUrl: true } });
    if (!old) return { error: "This category was already deleted. Reload the page." };
    await db.category.update({ where: { id }, data: row });
    if (old.imageUrl && old.imageUrl !== row.imageUrl) await removeUnusedUpload(old.imageUrl);
  } else {
    await db.category.create({ data: row });
  }

  updateTag("catalog");
  return { ok: true };
}

export async function deleteCategory(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  const id = String(formData.get("id"));
  const count = await db.product.count({ where: { categoryId: id } });
  if (count > 0) return { error: `এই ক্যাটাগরিতে ${count}টি পণ্য আছে — আগে সেগুলো সরান` };
  const children = await db.category.count({ where: { parentId: id } });
  if (children > 0) return { error: `এর ${children}টি সাবক্যাটাগরি আছে — আগে সেগুলো সরান` };
  const { imageUrl } = await db.category.delete({ where: { id } });
  if (imageUrl) await removeUnusedUpload(imageUrl);
  updateTag("catalog");
  return { ok: true };
}

/* ---------------- Orders ---------------- */

export type ManualOrderPayload = OrderInput & z.input<typeof manualOrderSchema>;

/** Order taken by phone, WhatsApp, etc. and typed in by an admin. */
export async function createManualOrder(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const admin = await requireAdmin();

  let id: string;
  try {
    const raw: unknown = JSON.parse(String(formData.get("payload")));
    const manual = manualOrderSchema.parse(raw);
    ({ id } = await createOrder(raw, { ...manual, createdBy: admin.email }));
  } catch (err) {
    if (err instanceof z.ZodError) return { error: err.issues[0]?.message ?? "Invalid data" };
    if (err instanceof OrderError) return { error: err.message };
    console.error("Manual order failed", err);
    return { error: "Could not save the order. Please try again." };
  }

  updateTag("catalog"); // stock changed
  redirect(`/admin/orders/${id}/invoice`);
}

const statusSchema = z.object({
  id: z.string().min(1),
  status: z.enum(ORDER_STATUSES),
  adminNote: z.string().trim().max(500).optional(),
});

export async function updateOrderStatus(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  const parsed = statusSchema.safeParse({
    id: formData.get("id"),
    status: formData.get("status"),
    adminNote: formData.get("adminNote") || undefined,
  });
  if (!parsed.success) return { error: "Invalid status" };
  const { id, status, adminNote } = parsed.data;

  await db.$transaction(async (tx) => {
    const order = await tx.order.findUniqueOrThrow({ where: { id }, include: { items: true } });
    const wasCancelled = order.status === "CANCELLED";
    const nowCancelled = status === "CANCELLED";

    // put stock back on cancel, take it again if an order is revived
    if (wasCancelled !== nowCancelled) {
      for (const it of order.items) {
        if (!it.variantId) continue;
        await tx.productVariant.updateMany({
          where: { id: it.variantId },
          data: { stock: nowCancelled ? { increment: it.quantity } : { decrement: it.quantity } },
        });
      }
    }
    await tx.order.update({ where: { id }, data: { status, adminNote: adminNote ?? null } });
  });

  updateTag("catalog");
  return { ok: true };
}

/** Removes an order for good. Any admin may do this. */
export async function deleteOrder(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id"));

  await db.$transaction(async (tx) => {
    const order = await tx.order.findUnique({ where: { id }, include: { items: true } });
    if (!order) return;
    // Matching the status too means a double click or a cancel at the same moment can't return stock twice.
    const { count } = await tx.order.deleteMany({ where: { id, status: order.status } });
    if (count === 0) throw new Error("The order was just changed. Reload and try again.");

    // Sent goods are gone, and cancelling already returned the stock.
    if (!OPEN_STATUSES.includes(order.status)) return;
    for (const it of order.items) {
      if (!it.variantId) continue;
      await tx.productVariant.updateMany({ where: { id: it.variantId }, data: { stock: { increment: it.quantity } } });
    }
  });

  updateTag("catalog");
  if (formData.get("stay")) refresh();
  else redirect("/admin/orders");
}

const paymentSchema = z.object({
  id: z.string().min(1),
  paidAmount: z.string().trim().transform(toLatinDigits).pipe(z.string().regex(/^\d{1,9}$/)).transform(Number),
  paymentMethod: z.enum(PAYMENT_METHODS),
});

/** Records how much of an order has been paid in total so far. */
export async function updateOrderPayment(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  const parsed = paymentSchema.safeParse({
    id: formData.get("id"),
    // the "Mark fully paid" button sends the order total instead of the typed amount
    paidAmount: formData.get("payAll") ?? formData.get("paidAmount"),
    paymentMethod: formData.get("paymentMethod"),
  });
  if (!parsed.success) return { error: "Enter the amount as a whole number" };
  const { id, paidAmount, paymentMethod } = parsed.data;

  const order = await db.order.findUnique({ where: { id }, select: { total: true } });
  if (!order) return { error: "Order not found" };
  if (paidAmount > order.total) return { error: `Paid amount can't be more than the total (৳${order.total})` };

  await db.order.update({ where: { id }, data: { paidAmount, paymentMethod } });
  refresh();
  return { ok: true };
}

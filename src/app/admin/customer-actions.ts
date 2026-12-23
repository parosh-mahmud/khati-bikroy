"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireAdmin, requireSuperAdmin } from "@/lib/auth";
import { getCustomer } from "@/lib/customers";
import { db } from "@/lib/db";
import { normalizePhone } from "@/lib/format";
import { orderInputSchema } from "@/lib/orders";
import type { ActionState } from "./actions";

/** Finds a saved customer by phone, to fill in the New order form. */
export async function lookupCustomer(phone: string) {
  await requireAdmin();
  const normalized = normalizePhone(String(phone));
  return normalized ? getCustomer({ phone: normalized }) : null;
}

const customerSchema = orderInputSchema
  .pick({ name: true, phone: true, address: true, area: true })
  .extend({ id: z.string().min(1), note: z.string().trim().max(500) });

export async function updateCustomer(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  const parsed = customerSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message };
  const { id, note, ...data } = parsed.data;

  const other = await db.customer.findUnique({ where: { phone: data.phone }, select: { id: true } });
  if (other && other.id !== id) return { error: "Another customer already has this phone number" };

  await db.customer.update({ where: { id }, data: { ...data, note: note || null } });
  refresh();
  return { ok: true };
}

/** Super admin only. Past orders stay for the accounts, just no longer linked. */
export async function deleteCustomer(formData: FormData) {
  await requireSuperAdmin();
  await db.customer.deleteMany({ where: { id: String(formData.get("id")) } });
  redirect("/admin/customers");
}

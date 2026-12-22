"use server";

import bcrypt from "bcryptjs";
import { refresh } from "next/cache";
import { z } from "zod";
import { ADMIN_ROLES, requireAdmin, requireSuperAdmin, setSessionCookie } from "@/lib/auth";
import { db } from "@/lib/db";
import type { ActionState } from "./actions";

// bcrypt only uses the first 72 bytes
const password = z.string().min(8, "Password must be at least 8 characters").max(72, "Password is too long");

const newAdminSchema = z.object({
  name: z.string().trim().min(1, "Enter a name").max(60),
  email: z.email("Enter a valid email").trim().toLowerCase(),
  password,
  role: z.enum(ADMIN_ROLES),
});

/** Super admin: add an admin. */
export async function createAdmin(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireSuperAdmin();
  const parsed = newAdminSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message };
  const { name, email, role } = parsed.data;

  if (await db.adminUser.findUnique({ where: { email }, select: { id: true } })) {
    return { error: "An admin with this email already exists" };
  }
  await db.adminUser.create({ data: { name, email, role, passwordHash: await bcrypt.hash(parsed.data.password, 10) } });
  refresh();
  return { ok: true };
}

const manageSchema = z.discriminatedUnion("intent", [
  z.object({ intent: z.literal("role"), id: z.string(), role: z.enum(ADMIN_ROLES) }),
  z.object({ intent: z.literal("toggle"), id: z.string() }),
  z.object({ intent: z.literal("reset"), id: z.string(), password }),
  z.object({ intent: z.literal("delete"), id: z.string() }),
]);

/** Super admin: change another admin's role, enable/disable, reset password or delete. */
export async function manageAdmin(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const me = await requireSuperAdmin();
  const parsed = manageSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Invalid request" };
  const input = parsed.data;
  if (input.id === me.sub) return { error: "Use My account to change your own login" };

  const target = await db.adminUser.findUnique({ where: { id: input.id } });
  if (!target) return { error: "Admin not found" };

  // never leave the shop without an active super admin
  const removesSuper =
    target.role === "SUPER_ADMIN" &&
    target.isActive &&
    (input.intent === "delete" || input.intent === "toggle" || (input.intent === "role" && input.role !== "SUPER_ADMIN"));
  if (removesSuper && (await db.adminUser.count({ where: { role: "SUPER_ADMIN", isActive: true } })) <= 1) {
    return { error: "Keep at least one active super admin" };
  }

  if (input.intent === "role") {
    await db.adminUser.update({ where: { id: target.id }, data: { role: input.role } });
  } else if (input.intent === "toggle") {
    await db.adminUser.update({ where: { id: target.id }, data: { isActive: !target.isActive } });
  } else if (input.intent === "reset") {
    await db.adminUser.update({
      where: { id: target.id },
      // signs them out everywhere
      data: { passwordHash: await bcrypt.hash(input.password, 10), sessionVersion: { increment: 1 } },
    });
  } else {
    await db.adminUser.delete({ where: { id: target.id } });
  }
  refresh();
  return { ok: true };
}

const ownPasswordSchema = z
  .object({ current: z.string().min(1, "Enter your current password"), password, confirm: z.string() })
  .refine((v) => v.password === v.confirm, { message: "New passwords don't match" });

/** Any admin: change their own password. Signs out their other devices. */
export async function changeOwnPassword(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const me = await requireAdmin();
  const parsed = ownPasswordSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message };

  const admin = await db.adminUser.findUniqueOrThrow({ where: { id: me.sub } });
  if (!(await bcrypt.compare(parsed.data.current, admin.passwordHash))) return { error: "Current password is wrong" };

  const updated = await db.adminUser.update({
    where: { id: me.sub },
    data: { passwordHash: await bcrypt.hash(parsed.data.password, 10), sessionVersion: { increment: 1 } },
  });
  // keep this device signed in
  await setSessionCookie({ sub: updated.id, email: updated.email, name: updated.name, v: updated.sessionVersion });
  return { ok: true };
}

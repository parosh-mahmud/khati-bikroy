"use server";

import { refresh, updateTag } from "next/cache";
import { z } from "zod";
import type { ActionState } from "@/app/admin/actions";
import { requireAdmin } from "@/lib/auth";
import { BANNER_SLOTS } from "@/lib/banners";
import { db } from "@/lib/db";
import { removeUnusedUpload, uploadExists, uploadName } from "@/lib/uploads";

const bannerSchema = z.object({
  id: z.string().optional(),
  slot: z.enum(BANNER_SLOTS),
  imageUrl: z.string().min(1, "Choose a picture first"),
  title: z.string().trim().min(1, "Write a short title").max(120, "Title is too long"),
  showTitle: z.boolean(),
  // pages of this store only
  href: z.string().regex(/^(\/(?!\/)[\w\-/]*)?$/, "Choose a page from the list"),
  sortOrder: z.coerce.number().int().min(-1000).max(1000),
  isActive: z.boolean(),
});

export type BannerInput = z.input<typeof bannerSchema>;

/** Any admin may add and change banners. */
export async function saveBanner(_prev: ActionState, input: BannerInput): Promise<ActionState> {
  await requireAdmin();
  const parsed = bannerSchema.safeParse(input);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Invalid data" };
  const { id, ...rest } = parsed.data;
  const data = { ...rest, href: rest.href || null };

  const exists = uploadName(data.imageUrl)
    ? await uploadExists(data.imageUrl)
    : await db.productImage.count({ where: { url: data.imageUrl } });
  if (!exists) return { error: "That picture is no longer available. Choose it again." };

  if (id) {
    const old = await db.banner.findUnique({ where: { id } });
    if (!old) return { error: "This banner was already deleted. Reload the page." };
    await db.banner.update({ where: { id }, data });
    if (old.imageUrl !== data.imageUrl) await removeUnusedUpload(old.imageUrl);
  } else {
    await db.banner.create({ data });
  }

  updateTag("catalog");
  refresh();
  return { ok: true };
}

export async function deleteBanner(_prev: ActionState, id: string): Promise<ActionState> {
  await requireAdmin();
  const old = await db.banner.findUnique({ where: { id: String(id) } });
  if (old) {
    await db.banner.delete({ where: { id: old.id } });
    await removeUnusedUpload(old.imageUrl);
  }
  updateTag("catalog");
  refresh();
  return { ok: true };
}

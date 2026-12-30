"use server";

import { refresh, updateTag } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { REVIEW_STATUSES } from "@/lib/reviews";
import { removeUnusedUpload } from "@/lib/uploads";

export async function setReviewStatus(formData: FormData) {
  await requireAdmin();
  const status = REVIEW_STATUSES.find((s) => s === formData.get("status"));
  if (!status) return;
  await db.review.updateMany({ where: { id: String(formData.get("id")) }, data: { status } });
  updateTag("catalog");
  refresh();
}

export async function deleteReview(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id"));
  const review = await db.review.findUnique({ where: { id }, select: { images: true } });
  if (review) {
    await db.review.deleteMany({ where: { id } });
    for (const url of review.images) await removeUnusedUpload(url);
  }
  updateTag("catalog");
  refresh();
}

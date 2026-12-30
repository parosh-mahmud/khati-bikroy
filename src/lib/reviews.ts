import { z } from "zod";
import { normalizePhone } from "@/lib/format";

export const MAX_REVIEW_PHOTOS = 3;
export const MAX_REVIEW_PHOTO_BYTES = 1.3 * 1024 * 1024; // three of them fit in one request on Vercel

export const REVIEW_STATUSES = ["PENDING", "APPROVED", "HIDDEN"] as const;
export type ReviewStatus = (typeof REVIEW_STATUSES)[number];

export const reviewSchema = z.object({
  productId: z.string().min(1).max(50),
  name: z.string().trim().min(2, "আপনার নাম লিখুন").max(60, "নাম আরও ছোট করুন"),
  phone: z
    .string()
    .transform((s) => normalizePhone(s) ?? "")
    .refine(Boolean, "সঠিক মোবাইল নম্বর দিন"),
  rating: z.coerce.number({ error: "রেটিং বাছুন" }).int().min(1, "রেটিং বাছুন").max(5, "রেটিং বাছুন"),
  body: z.string().trim().min(5, "আপনার মতামত লিখুন").max(2000, "মতামত আরও ছোট করুন"),
});

/** Count, average, share of 4-5 star reviews, and how many gave each number of stars. */
export function reviewTotals(groups: { rating: number; count: number }[]) {
  const stars = [5, 4, 3, 2, 1].map((rating) => ({ rating, count: groups.find((g) => g.rating === rating)?.count ?? 0 }));
  const count = stars.reduce((n, s) => n + s.count, 0);
  return {
    stars,
    count,
    average: count ? stars.reduce((n, s) => n + s.rating * s.count, 0) / count : 0,
    recommended: stars[0].count + stars[1].count,
  };
}

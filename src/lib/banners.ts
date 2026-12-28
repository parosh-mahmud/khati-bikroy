/** The two banner places at the top of the homepage. Safe to import in client code. */
export const BANNER_SLOTS = ["MAIN", "SIDE"] as const;

export type BannerSlot = (typeof BANNER_SLOTS)[number];

/**
 * `size` is the upload size we suggest. A banner place takes the shape (width / height)
 * of its first picture, kept between `min` and `max` so an odd picture can't fill the screen.
 */
export const bannerSlot: Record<BannerSlot, { label: string; size: string; ratio: number; min: number; max: number }> = {
  MAIN: { label: "Big banner", size: "2000 × 800", ratio: 2.5, min: 2, max: 4 },
  SIDE: { label: "Side banner", size: "1200 × 1000", ratio: 1.2, min: 0.7, max: 1.6 },
};

export function slotRatio(slot: BannerSlot, pictureRatio: number | null | undefined) {
  const { ratio, min, max } = bannerSlot[slot];
  return Math.min(max, Math.max(min, pictureRatio ?? ratio));
}

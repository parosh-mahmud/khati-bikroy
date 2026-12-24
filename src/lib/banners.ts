/** The two banner places at the top of the homepage. Safe to import in client code. */
export const BANNER_SLOTS = ["MAIN", "SIDE"] as const;

export type BannerSlot = (typeof BANNER_SLOTS)[number];

/** Recommended upload size, and the shape the store and the admin preview crop to. */
export const bannerSlot: Record<BannerSlot, { label: string; size: string; aspect: string }> = {
  MAIN: { label: "Big banner", size: "2000 × 800", aspect: "aspect-[5/2]" },
  SIDE: { label: "Side banner", size: "1200 × 1000", aspect: "aspect-[6/5]" },
};

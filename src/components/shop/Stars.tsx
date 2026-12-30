import { bn } from "@/lib/format";

/** Five stars, filled up to the rating. Parts of a star work too, like 4.3. */
export function Stars({ rating, className = "text-lg" }: { rating: number; className?: string }) {
  return (
    <span role="img" aria-label={`৫-এ ${bn(Math.round(rating * 10) / 10)} স্টার`} className={`relative inline-block whitespace-nowrap leading-none ${className}`}>
      <span aria-hidden className="text-sand-dark">★★★★★</span>
      <span aria-hidden className="absolute inset-y-0 left-0 overflow-hidden text-turmeric" style={{ width: `${(rating / 5) * 100}%` }}>★★★★★</span>
    </span>
  );
}

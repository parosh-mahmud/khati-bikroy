import { bn, discountPercent, taka } from "@/lib/format";

const spaced = (amount: number) => taka(amount).replace("৳", "৳ ");

/** Selling price, with the old price struck through and the discount under it. */
export function Price({ price, comparePrice, large }: { price: number; comparePrice?: number | null; large?: boolean }) {
  const off = discountPercent(price, comparePrice);
  return (
    <div>
      <p className={`font-medium leading-tight text-price ${large ? "text-4xl" : "text-xl md:text-2xl"}`}>{spaced(price)}</p>
      {comparePrice && comparePrice > price && (
        <p className={`mt-0.5 ${large ? "text-base" : "text-sm"}`}>
          <del className="text-ink-soft/80">
            <span className="sr-only">আগের দাম </span>
            {spaced(comparePrice)}
          </del>
          {off > 0 && <span className="ml-2 text-ink">-{bn(off)}%</span>}
        </p>
      )}
    </div>
  );
}

/** "Save 57%" on the corner of a product picture. */
export function SaveBadge({ price, comparePrice, large }: { price: number; comparePrice?: number | null; large?: boolean }) {
  const off = discountPercent(price, comparePrice);
  if (off <= 0) return null;
  return (
    <span
      className={`pointer-events-none absolute rounded-full bg-clay font-latin font-bold text-white shadow-sm ${large ? "left-4 top-4 px-4 py-1.5 text-base" : "left-2 top-2 px-2.5 py-1 text-xs md:left-3 md:top-3"}`}
    >
      Save {off}%
    </span>
  );
}

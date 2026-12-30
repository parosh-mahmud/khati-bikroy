import { bn, discountPercent, taka } from "@/lib/format";

const spaced = (amount: number) => taka(amount).replace("৳", "৳ ");

/** Selling price, with the old price struck through and the discount under it. */
export function Price({ price, comparePrice }: { price: number; comparePrice?: number | null }) {
  const off = discountPercent(price, comparePrice);
  return (
    <div>
      <p className="text-xl font-medium leading-tight text-price md:text-2xl">{spaced(price)}</p>
      {comparePrice && comparePrice > price && (
        <p className="mt-0.5 text-sm">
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

/** Selling price, old price and "Save 3%" on one line. */
export function PriceLine({ price, comparePrice, large }: { price: number; comparePrice?: number | null; large?: boolean }) {
  const off = discountPercent(price, comparePrice);
  return (
    <p className={`flex flex-wrap items-center gap-y-1 ${large ? "gap-x-3" : "gap-x-2"}`}>
      <span className={`font-semibold leading-tight text-price ${large ? "text-3xl" : "text-lg"}`}>{taka(price)}</span>
      {comparePrice && comparePrice > price && (
        <del className={`text-ink-soft/70 ${large ? "text-2xl" : "text-sm"}`}>
          <span className="sr-only">আগের দাম </span>
          {taka(comparePrice)}
        </del>
      )}
      {large && off > 0 && <span className="rounded bg-paddy px-2 py-1 font-latin text-xs font-semibold leading-none text-white">Save {off}%</span>}
    </p>
  );
}

/** "Save 57%" on the corner of a product picture. */
export function SaveBadge({ price, comparePrice }: { price: number; comparePrice?: number | null }) {
  const off = discountPercent(price, comparePrice);
  if (off <= 0) return null;
  return (
    <span
      className="pointer-events-none absolute left-2 top-2 rounded-full bg-clay px-2.5 py-1 font-latin text-xs font-bold text-white shadow-sm md:left-3 md:top-3"
    >
      Save {off}%
    </span>
  );
}

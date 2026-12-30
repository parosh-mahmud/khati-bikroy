import type { getReviews } from "@/lib/data";
import { bn } from "@/lib/format";
import { ReviewForm } from "./ReviewForm";
import { ReviewList } from "./ReviewList";
import { Stars } from "./Stars";

const day = (d: Date) => d.toLocaleDateString("bn-BD", { timeZone: "Asia/Dhaka", day: "numeric", month: "long", year: "numeric" });

/** Rating totals beside the review form, with the approved reviews under them. */
export function Reviews({ productId, data }: { productId: string; data: Awaited<ReturnType<typeof getReviews>> }) {
  const { count, average, recommended, stars, list } = data;
  const percent = (n: number) => (count ? Math.round((n / count) * 100) : 0);

  return (
    <div className="grid gap-8 lg:grid-cols-[280px_minmax(0,1fr)] lg:gap-12">
      <div>
        <div className="flex items-center gap-4">
          <p className="text-6xl font-bold leading-none text-paddy-dark">{bn(average.toFixed(1))}</p>
          <div>
            <p className="text-sm font-semibold">গড় রেটিং</p>
            <p className="mt-1 flex items-center gap-1.5 text-xs text-ink-soft"><Stars rating={average} /> ({bn(count)}টি রিভিউ)</p>
          </div>
        </div>
        <p className="mt-4 flex items-baseline gap-2">
          <span className="text-xl font-semibold">{bn(percent(recommended))}%</span>
          <span className="text-sm">পছন্দ করেছেন <span className="text-xs text-ink-soft">({bn(count)} জনে {bn(recommended)} জন)</span></span>
        </p>
        <ul className="mt-4 space-y-2.5">
          {stars.map((s) => (
            <li key={s.rating} className="flex items-center gap-3">
              <Stars rating={s.rating} className="text-base" />
              <span className="h-2 flex-1 overflow-hidden rounded-full bg-sand">
                <span className="block h-full rounded-full bg-turmeric" style={{ width: `${percent(s.count)}%` }} />
              </span>
              <span className="w-10 text-right text-xs text-ink-soft">{bn(percent(s.count))}%</span>
            </li>
          ))}
        </ul>
      </div>
      <div className="min-w-0">
        {list.length > 0 && (
          <div className="mb-8">
            <h3 className="mb-4 text-lg font-bold">ক্রেতাদের মতামত</h3>
            <ReviewList reviews={list.map(({ createdAt, ...r }) => ({ ...r, date: day(createdAt) }))} />
          </div>
        )}
        <h3 className="underlined text-xl font-bold">আপনার রিভিউ দিন</h3>
        <div className="mt-4"><ReviewForm productId={productId} /></div>
      </div>
    </div>
  );
}

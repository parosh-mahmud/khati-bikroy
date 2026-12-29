import Link from "next/link";

type Props = {
  en?: string;
  bn: string;
  href?: string;
  linkLabel?: string;
  style?: "marker" | "circled";
};

/** "BEST SELLERS - <marked Bangla>" with a "সব দেখুন" link on the right. */
export function SectionHeading({ en, bn, href, linkLabel = "সব দেখুন", style = "marker" }: Props) {
  return (
    <div className="mb-6 flex md:mb-8 items-end justify-between gap-4">
      <h2 className="text-2xl font-bold leading-tight md:text-4xl">
        {en && <span className="font-latin tracking-tight">{en} – </span>}
        <span className={`font-display font-normal ${style}`}>{bn}</span>
      </h2>
      {href && (
        <Link
          href={href}
          className="shrink-0 border-b-2 border-ink pb-1 text-sm font-semibold transition hover:border-paddy hover:text-paddy md:text-base"
        >
          {linkLabel}
        </Link>
      )}
    </div>
  );
}

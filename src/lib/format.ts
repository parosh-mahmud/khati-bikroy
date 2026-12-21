const bnNumber = new Intl.NumberFormat("bn-BD");

const BN_DIGITS = "০১২৩৪৫৬৭৮৯";

/** 1250 -> "৳১,২৫০" */
export function taka(amount: number) {
  return `৳${bnNumber.format(amount)}`;
}

/** 12 -> "১২" */
export function bn(n: number | string) {
  return String(n).replace(/[0-9]/g, (d) => BN_DIGITS[Number(d)]);
}

/** "০১৭১২" -> "01712" */
export function toLatinDigits(s: string) {
  return s.replace(/[০-৯]/g, (d) => String(BN_DIGITS.indexOf(d)));
}

/** Normalise a Bangladeshi mobile number to 01XXXXXXXXX, or null if invalid. */
export function normalizePhone(input: string) {
  let p = toLatinDigits(input).replace(/[\s\-()]/g, "");
  if (p.startsWith("+88")) p = p.slice(3);
  else if (p.startsWith("88") && p.length === 13) p = p.slice(2);
  return /^01[3-9]\d{8}$/.test(p) ? p : null;
}

export function discountPercent(price: number, compare?: number | null) {
  if (!compare || compare <= price) return 0;
  return Math.round(((compare - price) / compare) * 100);
}

export function formatDate(d: Date | string) {
  return new Date(d).toLocaleString("en-GB", {
    timeZone: "Asia/Dhaka", // hosted servers run on UTC
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/** Start of a "YYYY-MM-DD" day in Bangladesh, or null if invalid. */
export function dhakaDay(day: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return null;
  const d = new Date(`${day}T00:00:00+06:00`);
  return Number.isNaN(d.getTime()) ? null : d;
}

/** Today's date in Bangladesh as "YYYY-MM-DD". */
export const dhakaToday = () => new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Dhaka" });

export function slugify(s: string) {
  return s
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

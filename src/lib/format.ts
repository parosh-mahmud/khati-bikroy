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

const BN_LATIN: Record<string, string> = {
  অ: "o", আ: "a", ই: "i", ঈ: "i", উ: "u", ঊ: "u", ঋ: "ri", এ: "e", ঐ: "oi", ও: "o", ঔ: "ou",
  "া": "a", "ি": "i", "ী": "i", "ু": "u", "ূ": "u", "ৃ": "ri", "ে": "e", "ৈ": "oi", "ো": "o", "ৌ": "ou",
  "ং": "ng", "ঃ": "h", "ৎ": "t",
};
const BN_CONSONANTS: Record<string, string> = {
  ক: "k", খ: "kh", গ: "g", ঘ: "gh", ঙ: "ng", চ: "ch", ছ: "ch", জ: "j", ঝ: "jh", ঞ: "n", ট: "t", ঠ: "th", ড: "d", ঢ: "dh", ণ: "n",
  ত: "t", থ: "th", দ: "d", ধ: "dh", ন: "n", প: "p", ফ: "f", ব: "b", ভ: "bh", ম: "m", য: "j", র: "r", ল: "l", শ: "sh", ষ: "sh", স: "s", হ: "h",
};

/** Rough English spelling of Bangla text, for web addresses: "রুই মাছ" -> "rui mach" */
function banglaToLatin(s: string) {
  return toLatinDigits(s)
    .normalize("NFC") // writes ড় ঢ় য় as letter + dot
    .replace(/\u09cdয/g, "y")
    // a consonant with no vowel sign, inside a word, is said with "o"
    .replace(/([ক-হ])(?=[ক-হং])/g, (_, c: string) => `${BN_CONSONANTS[c] ?? ""}o`)
    .replace(/[ডঢ]\u09bc/g, "r")
    .replace(/য\u09bc/g, "y")
    .replace(/[\u0980-\u09ff]/g, (c) => BN_CONSONANTS[c] ?? BN_LATIN[c] ?? "");
}

/** "রুই মাছ | Rui Fish", or only the Bangla name when there is no English one. */
export function bothNames(p: { nameBn: string; nameEn: string }, separator = " | ") {
  return [p.nameBn, p.nameEn].filter(Boolean).join(separator);
}

export function slugify(s: string) {
  return banglaToLatin(s)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

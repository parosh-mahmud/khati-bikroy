import { bn, toLatinDigits } from "@/lib/format";

/** Units an admin can pick. `bn` is what customers see after the amount. */
export const SIZE_UNITS = [
  { key: "g", bn: "গ্রাম", en: "gram", group: "Weight" },
  { key: "kg", bn: "কেজি", en: "kg", group: "Weight" },
  { key: "ml", bn: "মিলি", en: "ml", group: "Liquid" },
  { key: "l", bn: "লিটার", en: "litre", group: "Liquid" },
  { key: "ti", bn: "টি", en: "count", group: "Count" },
  { key: "pcs", bn: "পিস", en: "piece", group: "Count" },
  { key: "hali", bn: "হালি", en: "4 pieces", group: "Count" },
  { key: "dozen", bn: "ডজন", en: "12 pieces", group: "Count" },
] as const;

export type SizeUnit = (typeof SIZE_UNITS)[number]["key"] | "custom";
/** What the admin typed: an amount with a unit, or their own words (unit "custom"). */
export type SizeInput = { amount: string; unit: SizeUnit; custom: string };

/** "250" + গ্রাম -> "২৫০ গ্রাম". Empty while the amount is missing or not a number above 0. */
export function sizeLabel({ amount, unit, custom }: SizeInput) {
  if (unit === "custom") return custom.trim();
  const latin = toLatinDigits(amount).trim();
  const n = /^\d+(\.\d+)?$/.test(latin) ? Number(latin) : 0;
  if (n <= 0) return "";
  const word = SIZE_UNITS.find((u) => u.key === unit)!.bn;
  return `${bn(String(n))}${unit === "ti" ? "" : " "}${word}`; // ৩০টি is written as one word
}

/** Reads a saved size back into the form. Anything the units can't rewrite exactly stays as own words. */
export function readSize(label: string): SizeInput {
  const same = (s: string) => toLatinDigits(s.normalize("NFC")).replace(/\s+/g, "");
  const amount = /^[\d.]+/.exec(toLatinDigits(label.trim()))?.[0] ?? "";
  for (const { key } of SIZE_UNITS) {
    const size: SizeInput = { amount, unit: key, custom: "" };
    const written = sizeLabel(size);
    if (written && same(written) === same(label)) return size;
  }
  return { amount: "", unit: "custom", custom: label };
}

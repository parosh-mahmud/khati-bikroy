import { bn, toLatinDigits } from "@/lib/format";
import { parseSize } from "@/lib/order-summary";

type Row = { label: string; price: string; comparePrice: string };

const trim = (n: number) => String(Number(n.toFixed(3)));

/** Writes an amount the way the admin wrote the last one: same language, and pieces in the same word. */
function writeSize(unit: "g" | "ml" | "pcs", amount: number, like: string) {
  const bangla = /[\u0980-\u09ff]/.test(like);
  const digits = (n: number) => (bangla ? bn(trim(n)) : trim(n));
  if (unit !== "pcs") {
    const big = amount >= 1000;
    const words = unit === "g" ? (bangla ? ["কেজি", "গ্রাম"] : ["kg", "gm"]) : bangla ? ["লিটার", "মিলি"] : ["litre", "ml"];
    return `${digits(big ? amount / 1000 : amount)} ${words[big ? 0 : 1]}`;
  }
  const word = /^[\d.,\s]*(?:আধা|হাফ|half)?\s*([^\s\d(]+)/i.exec(toLatinDigits(like))?.[1] ?? "টি";
  const each = parseSize(`1 ${word}`)?.amount ?? 1; // a dozen is 12, a hali 4
  const gap = /^[\d.,]+\s/.test(toLatinDigits(like)) || each > 1 ? " " : "";
  return `${digits(amount / each)}${gap}${word}`;
}

/**
 * The size that follows the ones already there: ১ কেজি -> ২ কেজি -> ৩ কেজি,
 * with the price worked out from the last size. Blank when the last size has no clear amount.
 */
export function nextSize(rows: Row[]): Row {
  const blank = { label: "", price: "", comparePrice: "" };
  const last = rows.at(-1);
  const size = last && parseSize(last.label);
  if (!last || !size) return blank;

  const before = rows.length > 1 ? parseSize(rows[rows.length - 2].label) : null;
  const gap = before?.unit === size.unit ? size.amount - before.amount : 0;
  const step = gap > 0 ? gap : size.amount;
  const taken = new Set(rows.map((r) => parseSize(r.label)).map((s) => s && `${s.unit}${s.amount}`));
  let amount = size.amount + step;
  while (taken.has(`${size.unit}${amount}`)) amount += step;

  const scale = (money: string) => {
    const n = Number(money);
    return n > 0 ? String(Math.round((n * amount) / size.amount)) : "";
  };
  return { label: writeSize(size.unit, amount, last.label.normalize("NFC").trim()), price: scale(last.price), comparePrice: scale(last.comparePrice) };
}

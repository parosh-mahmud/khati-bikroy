import { toLatinDigits } from "@/lib/format";

/** Whole grams, millilitres and pieces, so sums never pick up rounding errors. */
type Size = { unit: "g" | "ml" | "pcs"; amount: number };

const UNITS: [RegExp, Size["unit"], number][] = [
  [/^(কেজি|কিলোগ্রাম|কিলো|kgs?|kilos?|kilograms?)(?![a-z])/, "g", 1000],
  [/^(গ্রাম|gm|grams?|g)(?![a-z])/, "g", 1],
  [/^(মিলিলিটার|মিলি|মি\.?লি\.?|ml)(?![a-z])/, "ml", 1],
  [/^(লিটার|লি\.?|lit(?:er|re)s?|ltr|l)(?![a-z])/, "ml", 1000],
  [/^(ডজন|dozens?|dz)(?![a-z])/, "pcs", 12],
  [/^(হালি|hali)(?![a-z])/, "pcs", 4],
  [/^(টি|টা|পিস|pcs?|pieces?)(?![a-z])/, "pcs", 1],
];

/** "২ কেজি" -> 2000 g, "১ ডজন" -> 12 pcs. Null when the amount isn't clear. */
export function parseSize(label: string): Size | null {
  const s = toLatinDigits(label.normalize("NFC")).toLowerCase().replace(/(\d),(?=\d)/g, "$1").trim();
  if (/\d\s*(-|–|—|to|থেকে)\s*\d/.test(s)) return null; // "1-1.5 kg" has no exact amount
  const match = /^(\d+(?:\.\d+)?|আধা|হাফ|half)?\s*(.+)$/.exec(s);
  if (!match) return null;
  const count = match[1] === undefined ? 1 : /^\d/.test(match[1]) ? Number(match[1]) : 0.5;
  for (const [pattern, unit, factor] of UNITS) {
    const amount = Math.round(count * factor);
    if (pattern.test(match[2])) return amount > 0 ? { unit, amount } : null;
  }
  return null;
}

/** A running total. Sizes that can't be measured are counted by their label. */
export type Amount = { g: number; ml: number; pcs: number; other: Record<string, number> };

export const emptyAmount = (): Amount => ({ g: 0, ml: 0, pcs: 0, other: {} });

export function addSize(total: Amount, label: string, quantity: number) {
  const size = parseSize(label);
  if (size) total[size.unit] += size.amount * quantity;
  else total.other[label] = (total.other[label] ?? 0) + quantity;
}

const num = (n: number) => n.toLocaleString("en-IN", { maximumFractionDigits: 3 });

/** "12.5 kg", "6 litre", "24 pcs"; joined with + when a product is sold both ways. */
export function formatAmount(a: Amount) {
  return [
    a.g > 0 && `${num(a.g / 1000)} kg`,
    a.ml > 0 && `${num(a.ml / 1000)} litre`,
    a.pcs > 0 && `${num(a.pcs)} pcs`,
    ...Object.entries(a.other).map(([label, n]) => `${num(n)} × ${label}`),
  ]
    .filter(Boolean)
    .join(" + ");
}

export function formatSize(label: string, quantity: number) {
  const a = emptyAmount();
  addSize(a, label, quantity);
  return formatAmount(a);
}

/** Confirmed but not sent yet: these goods still have to be bought. */
export const TO_BUY_STATUSES = ["CONFIRMED", "PROCESSING"];
/** Everything not sent yet, including orders nobody has confirmed. */
export const OPEN_STATUSES = ["PENDING", ...TO_BUY_STATUSES];

type Item = {
  productId: string | null;
  nameBn: string;
  nameEn: string;
  variantLabel: string;
  quantity: number;
  lineTotal: number;
  product?: { sortOrder: number } | null;
};

type SummaryOrder = { id: string; status: string; items: Item[] };

export type ProductSummary<O> = {
  key: string;
  nameBn: string;
  nameEn: string;
  sortOrder: number;
  /** all orders given, cancelled ones left out */
  total: Amount;
  toBuy: Amount;
  waiting: Amount;
  sales: number;
  sizes: Map<string, number>;
  /** one entry per order that contains the product */
  orders: Map<string, { order: O; amount: Amount }>;
};

/** Adds up what each product needs across orders. Cancelled orders never count. */
export function summarizeProducts<O extends SummaryOrder>(orders: O[]): ProductSummary<O>[] {
  const products = new Map<string, ProductSummary<O>>();
  for (const order of orders) {
    if (order.status === "CANCELLED") continue;
    for (const it of order.items) {
      const key = it.productId ?? `name:${it.nameBn}`; // deleted products keep only their name
      let p = products.get(key);
      if (!p) {
        p = {
          key,
          nameBn: it.nameBn,
          nameEn: it.nameEn,
          sortOrder: it.product?.sortOrder ?? 9999,
          total: emptyAmount(),
          toBuy: emptyAmount(),
          waiting: emptyAmount(),
          sales: 0,
          sizes: new Map(),
          orders: new Map(),
        };
        products.set(key, p);
      }
      const entry = p.orders.get(order.id) ?? { order, amount: emptyAmount() };
      p.orders.set(order.id, entry);
      const totals = [p.total, entry.amount];
      if (TO_BUY_STATUSES.includes(order.status)) totals.push(p.toBuy);
      if (order.status === "PENDING") totals.push(p.waiting);
      for (const t of totals) addSize(t, it.variantLabel, it.quantity);
      p.sales += it.lineTotal;
      p.sizes.set(it.variantLabel, (p.sizes.get(it.variantLabel) ?? 0) + it.quantity);
    }
  }
  return [...products.values()].sort((a, b) => a.sortOrder - b.sortOrder || a.nameEn.localeCompare(b.nameEn));
}

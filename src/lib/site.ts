import { bn } from "./format";

export const site = {
  nameBn: "খাঁটি বিক্রয়",
  nameEn: "KhatiBikroy",
  domain: "khatibikroy.com",
  taglineBn: "দেশের খাঁটি পণ্য, সরাসরি উৎস থেকে",
  descriptionEn:
    "Fresh Bangladeshi village food — fish, chicken, duck, milk, eggs and mustard oil — sourced directly from village producers.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  phone: process.env.NEXT_PUBLIC_PHONE ?? "01715963847",
  whatsapp: process.env.NEXT_PUBLIC_WHATSAPP ?? "8801715963847",
  address: "যশোর, বাংলাদেশ",
  social: {
    facebook: "https://facebook.com/",
    instagram: "https://instagram.com/",
    youtube: "https://youtube.com/",
  },
};

/** Delivery areas and what each costs in taka; 0 is free. The customer picks one when ordering. */
export const delivery = {
  INSIDE_JASHORE: { labelBn: "যশোরের ভিতরে", labelEn: "Inside Jashore", charge: 0, days: "১-২ দিন" },
  OUTSIDE_JASHORE: { labelBn: "যশোরের বাইরে", labelEn: "Outside Jashore", charge: 130, days: "২-৪ দিন" },
} as const;

export type DeliveryArea = keyof typeof delivery;

/** Areas no longer offered, still shown on the orders that used them. */
const pastAreas: Record<string, string> = { INSIDE_DHAKA: "Inside Dhaka", OUTSIDE_DHAKA: "Outside Dhaka" };

export const areaLabel = (area: string) => delivery[area as DeliveryArea]?.labelEn ?? pastAreas[area] ?? area;

export const deliveryChargeFor = (area: DeliveryArea): number => delivery[area].charge;

/** A saved customer's area as one we offer today. The old Dhaka areas are all outside Jashore. */
export const currentArea = (area: string): DeliveryArea => (area in delivery ? (area as DeliveryArea) : "OUTSIDE_JASHORE");

const chargeBn = (area: DeliveryArea) => (delivery[area].charge ? `৳${bn(delivery[area].charge)}` : "ফ্রি");

/** The delivery rule in one line, for customers. */
export const deliveryNote = `যশোরে ডেলিভারি ${chargeBn("INSIDE_JASHORE")}, যশোরের বাইরে ${chargeBn("OUTSIDE_JASHORE")}`;

export const ORDER_STATUSES = [
  "PENDING",
  "CONFIRMED",
  "PROCESSING",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const statusLabel: Record<OrderStatus, { bn: string; en: string; tone: string }> = {
  PENDING: { bn: "অপেক্ষমাণ", en: "Pending", tone: "bg-amber-100 text-amber-800" },
  CONFIRMED: { bn: "নিশ্চিত", en: "Confirmed", tone: "bg-sky-100 text-sky-800" },
  PROCESSING: { bn: "প্রস্তুত হচ্ছে", en: "Processing", tone: "bg-indigo-100 text-indigo-800" },
  SHIPPED: { bn: "পাঠানো হয়েছে", en: "Shipped", tone: "bg-violet-100 text-violet-800" },
  DELIVERED: { bn: "পৌঁছে গেছে", en: "Delivered", tone: "bg-emerald-100 text-emerald-800" },
  CANCELLED: { bn: "বাতিল", en: "Cancelled", tone: "bg-rose-100 text-rose-800" },
};

/** Where an order came from. Everything except WEBSITE is entered by an admin. */
export const MANUAL_ORDER_SOURCES = ["PHONE", "WHATSAPP", "FACEBOOK", "OTHER"] as const;
export const ORDER_SOURCES = ["WEBSITE", ...MANUAL_ORDER_SOURCES] as const;

export type OrderSource = (typeof ORDER_SOURCES)[number];

export const sourceLabel: Record<OrderSource, string> = {
  WEBSITE: "Website",
  PHONE: "Phone call",
  WHATSAPP: "WhatsApp",
  FACEBOOK: "Facebook",
  OTHER: "Other",
};

export const PAYMENT_METHODS = ["COD", "BKASH", "NAGAD", "BANK"] as const;

export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

export const paymentMethodLabel: Record<PaymentMethod, string> = {
  COD: "Cash",
  BKASH: "bKash",
  NAGAD: "Nagad",
  BANK: "Bank",
};

/** DUE is a filter covering UNPAID + PARTIAL orders that are not cancelled. */
export const PAYMENT_STATUSES = ["DUE", "UNPAID", "PARTIAL", "PAID"] as const;

export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

export const paymentLabel: Record<PaymentStatus, { bn: string; en: string; tone: string }> = {
  DUE: { bn: "বাকি", en: "Due", tone: "bg-rose-100 text-rose-800" },
  UNPAID: { bn: "অপরিশোধিত", en: "Unpaid", tone: "bg-rose-100 text-rose-800" },
  PARTIAL: { bn: "আংশিক", en: "Partly paid", tone: "bg-amber-100 text-amber-800" },
  PAID: { bn: "পরিশোধিত", en: "Paid", tone: "bg-emerald-100 text-emerald-800" },
};

type Payable = { total: number; paidAmount: number; status: string };

export function paymentStatus(o: Pick<Payable, "total" | "paidAmount">): Exclude<PaymentStatus, "DUE"> {
  if (o.paidAmount >= o.total) return "PAID";
  return o.paidAmount > 0 ? "PARTIAL" : "UNPAID";
}

/** Money still to collect. Cancelled orders owe nothing. */
export const orderDue = (o: Payable) => (o.status === "CANCELLED" ? 0 : Math.max(0, o.total - o.paidAmount));

export const whatsappLink = (text?: string) =>
  `https://wa.me/${site.whatsapp}${text ? `?text=${encodeURIComponent(text)}` : ""}`;

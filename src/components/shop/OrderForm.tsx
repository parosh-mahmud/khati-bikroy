"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { bn, taka } from "@/lib/format";
import { delivery, deliveryChargeFor, site, whatsappLink, type DeliveryArea } from "@/lib/site";
import { Icon, WhatsAppIcon } from "./Misc";

export type OrderLine = { variantId: string; qty: number; price: number; nameBn: string; label: string };

type Props = {
  items: OrderLine[];
  onPlaced?: () => void;
};

type FieldErrors = Partial<Record<"name" | "phone" | "address" | "area" | "items" | "form", string>>;

const inputCls =
  "w-full rounded-xl border border-sand-dark bg-white px-4 py-3 text-[15px] outline-none transition focus:border-paddy focus:ring-2 focus:ring-paddy/20";

export function OrderForm({ items, onPlaced }: Props) {
  const router = useRouter();
  // the customer has to choose: the charge depends on it
  const [area, setArea] = useState<DeliveryArea | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});

  const subtotal = items.reduce((s, i) => s + i.qty * i.price, 0);
  const deliveryCharge = area ? deliveryChargeFor(area) : null;
  const total = subtotal + (deliveryCharge ?? 0);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!area) {
      setErrors({ area: "ডেলিভারি এলাকা বাছুন" });
      e.currentTarget.querySelector<HTMLInputElement>('input[name="area"]')?.focus();
      return;
    }
    const fd = new FormData(e.currentTarget);
    setSubmitting(true);
    setErrors({});
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: fd.get("name"),
          phone: fd.get("phone"),
          address: fd.get("address"),
          note: fd.get("note"),
          area,
          items: items.map((i) => ({ variantId: i.variantId, quantity: i.qty })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrors({ ...(data.fieldErrors ?? {}), form: data.error ?? "কিছু ভুল হয়েছে" });
        return;
      }
      onPlaced?.();
      router.push(`/order/${data.order.orderNo}`);
    } catch {
      setErrors({ form: "নেটওয়ার্ক সমস্যা — আবার চেষ্টা করুন" });
    } finally {
      setSubmitting(false);
    }
  }

  const waText = `আমি অর্ডার করতে চাই:\n${items.map((i) => `• ${i.nameBn} (${i.label}) × ${i.qty}`).join("\n")}${area ? `\nডেলিভারি: ${delivery[area].labelBn}` : ""}`;

  return (
    <form onSubmit={onSubmit} className="space-y-5" noValidate>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="mb-1.5 block text-sm font-semibold">আপনার নাম <span className="font-latin text-xs font-normal text-ink-soft">Name</span></span>
          <input name="name" autoComplete="name" required className={inputCls} placeholder="পূর্ণ নাম" />
          {errors.name && <span className="mt-1 block text-xs text-clay">{errors.name}</span>}
        </label>
        <label className="block">
          <span className="mb-1.5 block text-sm font-semibold">মোবাইল নম্বর <span className="font-latin text-xs font-normal text-ink-soft">Phone</span></span>
          <input name="phone" type="tel" inputMode="tel" autoComplete="tel" required className={inputCls} placeholder="01XXXXXXXXX" />
          {errors.phone && <span className="mt-1 block text-xs text-clay">{errors.phone}</span>}
        </label>
      </div>

      <label className="block">
        <span className="mb-1.5 block text-sm font-semibold">পূর্ণ ঠিকানা <span className="font-latin text-xs font-normal text-ink-soft">Address</span></span>
        <textarea name="address" rows={2} required autoComplete="street-address" className={inputCls} placeholder="বাড়ি, রাস্তা, এলাকা, থানা, জেলা" />
        {errors.address && <span className="mt-1 block text-xs text-clay">{errors.address}</span>}
      </label>

      <fieldset>
        <legend className="mb-1.5 text-sm font-semibold">ডেলিভারি এলাকা বাছুন <span className="font-latin text-xs font-normal text-ink-soft">Delivery area</span></legend>
        <div className="grid gap-3 sm:grid-cols-2">
          {(Object.keys(delivery) as DeliveryArea[]).map((key) => {
            const d = delivery[key];
            const checked = area === key;
            return (
              <label
                key={key}
                className={`flex cursor-pointer items-center justify-between rounded-xl border-2 px-4 py-3 transition ${
                  checked ? "border-paddy bg-paddy-light" : errors.area ? "border-clay bg-white" : "border-sand-dark bg-white"
                }`}
              >
                <span className="flex items-center gap-3">
                  <input type="radio" name="area" value={key} checked={checked} onChange={() => {
                      setArea(key);
                      setErrors((p) => ({ ...p, area: undefined }));
                    }} className="accent-paddy" />
                  <span>
                    <span className="block text-sm font-semibold">{d.labelBn}</span>
                    <span className="text-xs text-ink-soft">{d.days}</span>
                  </span>
                </span>
                <span className="font-bold">{d.charge ? taka(d.charge) : "ফ্রি"}</span>
              </label>
            );
          })}
        </div>
        {errors.area && <p role="alert" className="mt-1.5 text-sm text-clay">{errors.area}</p>}
      </fieldset>

      <label className="block">
        <span className="mb-1.5 block text-sm font-semibold">বিশেষ নির্দেশনা <span className="text-xs font-normal text-ink-soft">(ঐচ্ছিক)</span></span>
        <input name="note" className={inputCls} placeholder="যেমন: বিকেলে ডেলিভারি দিন" />
      </label>

      <div className="flex items-center gap-3 rounded-xl border-2 border-turmeric bg-turmeric/10 px-4 py-3">
        <Icon name="cash" className="h-6 w-6 text-paddy" />
        <div>
          <p className="text-sm font-semibold">ক্যাশ অন ডেলিভারি</p>
          <p className="text-xs text-ink-soft">পণ্য হাতে পেয়ে মূল্য পরিশোধ করুন</p>
        </div>
      </div>

      <div className="space-y-2 rounded-2xl bg-sand p-4 text-sm">
        <div className="flex justify-between">
          <span className="text-ink-soft">পণ্যের মূল্য ({bn(items.reduce((n, i) => n + i.qty, 0))}টি)</span>
          <span>{taka(subtotal)}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-ink-soft">ডেলিভারি চার্জ</span>
          <span className={deliveryCharge === 0 ? "font-bold text-paddy" : ""}>{deliveryCharge === null ? "এলাকা বাছুন" : deliveryCharge === 0 ? "ফ্রি" : taka(deliveryCharge)}</span>
        </div>
        <div className="flex items-end justify-between border-t border-sand-dark pt-3">
          <span className="font-semibold">মোট</span>
          <span className="text-3xl font-bold text-paddy">{taka(total)}</span>
        </div>
      </div>

      {errors.form && <p className="rounded-xl bg-clay/10 px-4 py-3 text-sm text-clay-dark">{errors.form}</p>}

      <button
        type="submit"
        disabled={submitting || items.length === 0}
        className="flex h-14 w-full items-center justify-center gap-2 rounded-xl bg-turmeric text-lg font-bold text-ink transition hover:bg-turmeric-dark disabled:opacity-60"
      >
        {submitting ? "অর্ডার হচ্ছে..." : `অর্ডার নিশ্চিত করুন — ${taka(total)}`}
      </button>

      <div className="text-center">
        <p className="text-sm font-semibold">অর্ডার করতে সমস্যা হচ্ছে?</p>
        <p className="text-xs text-ink-soft">আমরা সবসময় আপনাকে সাহায্য করতে প্রস্তুত</p>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <a href={`tel:${site.phone}`} className="flex h-12 items-center justify-center gap-2 rounded-xl bg-clay text-sm font-semibold text-white hover:bg-clay-dark">
          <Icon name="phone" className="h-4 w-4" /> ফোনে অর্ডার
        </a>
        <a
          href={whatsappLink(waText)}
          target="_blank"
          rel="noopener noreferrer"
          className="flex h-12 items-center justify-center gap-2 rounded-xl bg-whatsapp text-sm font-semibold text-white hover:brightness-95"
        >
          <WhatsAppIcon className="h-4 w-4 shrink-0" />
            <span className="sm:hidden">হোয়াটসঅ্যাপ</span>
            <span className="hidden sm:inline">হোয়াটসঅ্যাপে অর্ডার</span>
        </a>
      </div>
    </form>
  );
}

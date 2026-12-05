"use client";

import { useState } from "react";
import { formatDate, taka, bn } from "@/lib/format";
import { ORDER_STATUSES, statusLabel, type OrderStatus } from "@/lib/site";

export function NewsletterForm() {
  const [state, setState] = useState<"idle" | "loading" | "done" | "error">("idle");

  return (
    <form
      className="flex overflow-hidden rounded-full border border-sand-dark bg-cream"
      onSubmit={async (e) => {
        e.preventDefault();
        const email = new FormData(e.currentTarget).get("email");
        setState("loading");
        const res = await fetch("/api/newsletter", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email }),
        }).catch(() => null);
        setState(res?.ok ? "done" : "error");
      }}
    >
      <input
        name="email"
        type="email"
        required
        placeholder={state === "done" ? "ধন্যবাদ! যুক্ত হয়েছেন ✓" : state === "error" ? "সঠিক ইমেইল দিন" : "আপনার ইমেইল"}
        className="min-w-0 flex-1 bg-transparent px-4 py-2.5 text-sm outline-none"
        aria-label="ইমেইল"
      />
      <button disabled={state === "loading"} className="bg-paddy px-5 text-sm font-semibold text-cream">
        যুক্ত হোন
      </button>
    </form>
  );
}

type Tracked = {
  orderNo: string;
  status: OrderStatus;
  customerName: string;
  subtotal: number;
  deliveryCharge: number;
  total: number;
  createdAt: string;
  items: { nameBn: string; variantLabel: string; quantity: number; lineTotal: number }[];
};

const flow: OrderStatus[] = ORDER_STATUSES.filter((s) => s !== "CANCELLED");

export function TrackOrderForm({ initialOrderNo = "" }: { initialOrderNo?: string }) {
  const [order, setOrder] = useState<Tracked | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setLoading(true);
    setError("");
    setOrder(null);
    const params = new URLSearchParams({ orderNo: String(fd.get("orderNo")), phone: String(fd.get("phone")) });
    const res = await fetch(`/api/orders/track?${params}`).catch(() => null);
    const data = await res?.json().catch(() => null);
    setLoading(false);
    if (!res?.ok) return setError(data?.error ?? "অর্ডার পাওয়া যায়নি");
    setOrder(data.order);
  }

  const stepIndex = order ? flow.indexOf(order.status) : -1;
  const input = "w-full rounded-xl border border-sand-dark bg-white px-4 py-3 outline-none focus:border-paddy";

  return (
    <div className="space-y-6">
      <form onSubmit={onSubmit} className="grid gap-3 rounded-3xl bg-white p-5 ring-1 ring-sand-dark/50 sm:grid-cols-[1fr_1fr_auto]">
        <input name="orderNo" required defaultValue={initialOrderNo} placeholder="অর্ডার নম্বর (KB...)" className={`${input} font-latin uppercase`} />
        <input name="phone" required type="tel" placeholder="মোবাইল নম্বর" className={input} />
        <button disabled={loading} className="h-12 rounded-xl bg-paddy px-6 font-semibold text-cream disabled:opacity-60">
          {loading ? "খুঁজছি..." : "ট্র্যাক করুন"}
        </button>
      </form>

      {error && <p className="rounded-xl bg-clay/10 px-4 py-3 text-sm text-clay-dark">{error}</p>}

      {order && (
        <div className="rounded-3xl bg-white p-6 ring-1 ring-sand-dark/50">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="font-latin text-sm text-ink-soft">#{order.orderNo}</p>
              <p className="text-sm text-ink-soft">{formatDate(order.createdAt)}</p>
            </div>
            <span className={`rounded-full px-3 py-1 text-sm font-semibold ${statusLabel[order.status].tone}`}>
              {statusLabel[order.status].bn}
            </span>
          </div>

          {order.status !== "CANCELLED" && (
            <ol className="my-6 grid grid-cols-5 gap-1">
              {flow.map((s, i) => (
                <li key={s} className="text-center">
                  <span className={`block h-2 rounded-full ${i <= stepIndex ? "bg-paddy" : "bg-sand"}`} />
                  <span className={`mt-2 block text-[11px] ${i <= stepIndex ? "font-semibold text-paddy" : "text-ink-soft"}`}>
                    {statusLabel[s].bn}
                  </span>
                </li>
              ))}
            </ol>
          )}

          <ul className="divide-y divide-sand text-sm">
            {order.items.map((it, i) => (
              <li key={i} className="flex justify-between py-2">
                <span>
                  {it.nameBn} ({it.variantLabel}) × {bn(it.quantity)}
                </span>
                <span>{taka(it.lineTotal)}</span>
              </li>
            ))}
          </ul>
          <div className="mt-3 flex justify-between border-t border-sand pt-3 font-bold">
            <span>মোট (ডেলিভারি সহ)</span>
            <span>{taka(order.total)}</span>
          </div>
        </div>
      )}
    </div>
  );
}

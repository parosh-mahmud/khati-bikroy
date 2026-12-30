"use client";

import Link from "next/link";
import { startTransition, useActionState, useRef, useState } from "react";
import { createManualOrder, type ManualOrderPayload } from "@/app/admin/actions";
import { lookupCustomer } from "@/app/admin/customer-actions";
import type { CustomerRow } from "@/lib/customers";
import { formatDate, normalizePhone, toLatinDigits } from "@/lib/format";
import { currentArea, delivery, deliveryChargeFor, MANUAL_ORDER_SOURCES, PAYMENT_METHODS, paymentMethodLabel, sourceLabel, type DeliveryArea } from "@/lib/site";
import { btnGhost, btnPrimary, Card, inputCls } from "./AdminUI";

type ManualSource = ManualOrderPayload["source"];
type Method = ManualOrderPayload["paymentMethod"];
type Option = { id: string; nameBn: string; nameEn: string; label: string; price: number; stock: number };

const tk = (n: number) => `৳${n.toLocaleString("en-IN")}`;
/** Digits only; Bangla digits are accepted too. */
const digits = (s: string) => toLatinDigits(s).replace(/\D/g, "");

/** Lets an admin enter an order taken by phone, WhatsApp, Facebook, etc. */
export function ManualOrderForm({ options, initialCustomer }: { options: Option[]; initialCustomer: CustomerRow | null }) {
  const [state, action, pending] = useActionState(createManualOrder, undefined);
  const [f, setF] = useState({
    name: initialCustomer?.name ?? "",
    phone: initialCustomer?.phone ?? "",
    address: initialCustomer?.address ?? "",
    area: currentArea(initialCustomer?.area ?? "INSIDE_JASHORE"),
    note: "",
    source: "PHONE" as ManualSource,
    status: "CONFIRMED" as "PENDING" | "CONFIRMED",
    discount: "",
    deliveryCharge: "",
    paidAmount: "",
    paymentMethod: "COD" as Method,
  });
  const [query, setQuery] = useState("");
  const [lines, setLines] = useState<{ variantId: string; quantity: string }[]>([]);

  const set = <K extends keyof typeof f>(k: K, v: (typeof f)[K]) => setF((p) => ({ ...p, [k]: v }));

  // undefined: no complete phone number yet, null: not a saved customer
  const [customer, setCustomer] = useState<CustomerRow | null | undefined>(initialCustomer ?? undefined);
  const [lookupFailed, setLookupFailed] = useState(false);
  const latestPhone = useRef(initialCustomer?.phone ?? null);
  const filled = useRef<CustomerRow | null>(initialCustomer);

  const applySaved = (c: CustomerRow) => {
    filled.current = c;
    setF((p) => ({ ...p, name: c.name, address: c.address, area: currentArea(c.area) }));
  };

  async function changePhone(value: string) {
    set("phone", value);
    const phone = normalizePhone(value);
    if (phone === latestPhone.current) return;
    latestPhone.current = phone;
    setCustomer(undefined);
    setLookupFailed(false);

    let found: CustomerRow | null = null;
    if (phone) {
      try {
        found = await lookupCustomer(phone);
      } catch {
        if (latestPhone.current === phone) setLookupFailed(true);
        return;
      }
      if (latestPhone.current !== phone) return; // number changed meanwhile
      setCustomer(found);
    }

    // Replace only empty fields and ones filled from the previous number,
    // never something the admin typed.
    const before = filled.current;
    filled.current = found;
    setF((p) => ({
      ...p,
      name: p.name === (before?.name ?? "") ? (found?.name ?? "") : p.name,
      address: p.address === (before?.address ?? "") ? (found?.address ?? "") : p.address,
      area: p.area === currentArea(before?.area ?? "INSIDE_JASHORE") ? currentArea(found?.area ?? "INSIDE_JASHORE") : p.area,
    }));
  }

  const differs = customer && (f.name !== customer.name || f.address !== customer.address || f.area !== customer.area);
  const setQty = (id: string, quantity: string) =>
    setLines((p) => p.map((l) => (l.variantId === id ? { ...l, quantity } : l)));

  const q = query.trim().toLowerCase();
  const matches = options.filter(
    (o) => !lines.some((l) => l.variantId === o.id) && `${o.nameBn} ${o.nameEn} ${o.label}`.toLowerCase().includes(q),
  );

  const rows = lines.map((l) => ({ ...l, option: options.find((o) => o.id === l.variantId)! }));
  const subtotal = rows.reduce((s, r) => s + r.option.price * Number(r.quantity), 0);
  const autoDelivery = deliveryChargeFor(f.area);
  const deliveryCharge = f.deliveryCharge === "" ? autoDelivery : Number(f.deliveryCharge);
  const discount = Number(f.discount);
  const total = subtotal + deliveryCharge - discount;
  const paidAmount = Number(f.paidAmount);

  const payload: ManualOrderPayload = {
    name: f.name,
    phone: f.phone,
    address: f.address,
    area: f.area,
    note: f.note,
    items: lines.map((l) => ({ variantId: l.variantId, quantity: Number(l.quantity) })),
    source: f.source,
    status: f.status,
    discount,
    paidAmount,
    paymentMethod: f.paymentMethod,
    deliveryCharge: f.deliveryCharge === "" ? undefined : Number(f.deliveryCharge),
  };

  return (
    <form
      // not action={action}: React then resets the form after a failed save, and the dropdowns show the wrong choice
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        startTransition(() => action(data));
      }}
      className="grid gap-6 lg:grid-cols-[1fr_320px]"
    >
      <input type="hidden" name="payload" value={JSON.stringify(payload)} />

      <div className="space-y-6">
        <Card>
          <h2 className="mb-4 font-semibold">Customer</h2>
          <div className="grid gap-4 md:grid-cols-2">
            <label className="text-sm">
              <span className="mb-1 block font-medium">Phone *</span>
              <input className={inputCls} type="tel" value={f.phone} onChange={(e) => changePhone(e.target.value)} placeholder="01XXXXXXXXX" autoComplete="off" autoFocus={!initialCustomer} required />
            </label>
            <label className="text-sm">
              <span className="mb-1 block font-medium">Name *</span>
              <input className={inputCls} value={f.name} onChange={(e) => set("name", e.target.value)} required />
            </label>
            <label className="text-sm md:col-span-2">
              <span className="mb-1 block font-medium">Full address *</span>
              <textarea rows={2} className={inputCls} value={f.address} onChange={(e) => set("address", e.target.value)} required />
            </label>
            <label className="text-sm">
              <span className="mb-1 block font-medium">Delivery area *</span>
              <select className={inputCls} value={f.area} onChange={(e) => set("area", e.target.value as DeliveryArea)}>
                {Object.entries(delivery).map(([key, d]) => (
                  <option key={key} value={key}>
                    {d.labelBn} · {d.labelEn} — {d.charge ? tk(d.charge) : "Free"}
                  </option>
                ))}
              </select>
            </label>
            <label className="text-sm">
              <span className="mb-1 block font-medium">Customer note</span>
              <input className={inputCls} value={f.note} onChange={(e) => set("note", e.target.value)} />
            </label>
          </div>
          <div aria-live="polite" className="mt-4 text-sm">
            {customer && (
              <div className="rounded-lg bg-paddy-light px-3 py-2.5">
                <p>
                  <b>Saved customer</b> · {customer.orders} {customer.orders === 1 ? "order" : "orders"} · {tk(customer.value)}
                  {customer.lastOrderAt && <> · last {formatDate(customer.lastOrderAt)}</>}
                  {customer.due > 0 && <b className="text-clay"> · {tk(customer.due)} due</b>}{" "}
                  <Link href={`/admin/customers/${customer.id}`} target="_blank" className="font-medium text-paddy underline">Profile</Link>
                </p>
                {customer.note && <p className="mt-1">Note: {customer.note}</p>}
                {differs && (
                  <p className="mt-1">
                    Details differ from the saved ones and will replace them.{" "}
                    <button type="button" onClick={() => applySaved(customer)} className="font-medium text-paddy underline">Use saved details</button>
                  </p>
                )}
              </div>
            )}
            {customer === null && <p className="text-gray-500">New customer. Details will be saved with this order.</p>}
            {lookupFailed && <p className="text-clay">Could not check for a saved customer. You can still fill in the details.</p>}
          </div>
        </Card>

        <Card>
          <h2 className="mb-4 font-semibold">Products</h2>
          {rows.length > 0 && (
            <ul className="mb-4 divide-y divide-gray-100 text-sm">
              {rows.map(({ option: o, quantity }) => (
                <li key={o.id} className="flex flex-wrap items-center gap-3 py-2.5">
                  <div className="min-w-40 flex-1">
                    <p className="font-medium">{o.nameBn}</p>
                    <p className="text-xs text-gray-500">
                      {[o.nameEn, o.label, tk(o.price)].filter(Boolean).join(" · ")}
                    </p>
                    {Number(quantity) > o.stock && <p className="text-xs text-red-600">Only {o.stock} in stock</p>}
                  </div>
                  <input
                    aria-label={`Quantity of ${o.nameEn || o.nameBn} ${o.label}`}
                    className={`${inputCls} !w-20`}
                    inputMode="numeric"
                    value={quantity}
                    onChange={(e) => setQty(o.id, digits(e.target.value))}
                    required
                  />
                  <span className="w-20 text-right font-medium">{tk(o.price * Number(quantity))}</span>
                  <button type="button" className="text-xs text-clay" onClick={() => setLines((p) => p.filter((l) => l.variantId !== o.id))}>
                    Remove
                  </button>
                </li>
              ))}
            </ul>
          )}
          <input
            className={inputCls}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") e.preventDefault(); // don't submit the order while searching
            }}
            placeholder="Search product to add (বাংলা or English)"
            aria-label="Search product to add"
          />
          <ul className="mt-2 max-h-64 divide-y divide-gray-100 overflow-y-auto rounded-lg border border-gray-200 text-sm">
            {matches.map((o) => (
              <li key={o.id}>
                <button
                  type="button"
                  disabled={o.stock < 1}
                  onClick={() => {
                    setLines((p) => [...p, { variantId: o.id, quantity: "1" }]);
                    setQuery("");
                  }}
                  className="flex w-full items-center justify-between gap-3 px-3 py-2 text-left hover:bg-paddy-light disabled:opacity-50"
                >
                  <span>
                    {o.nameBn} <span className="text-gray-500">{[o.nameEn, o.label].filter(Boolean).join(" · ")}</span>
                  </span>
                  <span className="shrink-0 text-xs text-gray-500">
                    {tk(o.price)} · {o.stock < 1 ? "out of stock" : `${o.stock} in stock`}
                  </span>
                </button>
              </li>
            ))}
            {matches.length === 0 && <li className="px-3 py-4 text-center text-gray-500">No matching product.</li>}
          </ul>
        </Card>
      </div>

      <aside className="space-y-6">
        <Card className="space-y-4">
          <label className="block text-sm">
            <span className="mb-1 block font-medium">Order came from</span>
            <select className={inputCls} value={f.source} onChange={(e) => set("source", e.target.value as ManualSource)}>
              {MANUAL_ORDER_SOURCES.map((s) => (
                <option key={s} value={s}>{sourceLabel[s]}</option>
              ))}
            </select>
          </label>
          <label className="block text-sm">
            <span className="mb-1 block font-medium">Status</span>
            <select className={inputCls} value={f.status} onChange={(e) => set("status", e.target.value as "PENDING" | "CONFIRMED")}>
              <option value="CONFIRMED">Confirmed</option>
              <option value="PENDING">Pending</option>
            </select>
          </label>
          <label className="block text-sm">
            <span className="mb-1 block font-medium">Delivery charge (৳)</span>
            <input
              className={inputCls}
              inputMode="numeric"
              value={f.deliveryCharge}
              onChange={(e) => set("deliveryCharge", digits(e.target.value))}
              placeholder={autoDelivery ? `${autoDelivery} (standard)` : "Free"}
            />
          </label>
          <label className="block text-sm">
            <span className="mb-1 block font-medium">Discount (৳)</span>
            <input className={inputCls} inputMode="numeric" value={f.discount} onChange={(e) => set("discount", digits(e.target.value))} placeholder="0" />
          </label>
          <div className="grid grid-cols-2 gap-2">
            <label className="block text-sm">
              <span className="mb-1 block font-medium">Already paid (৳)</span>
              <input className={inputCls} inputMode="numeric" value={f.paidAmount} onChange={(e) => set("paidAmount", digits(e.target.value))} placeholder="0" />
            </label>
            <label className="block text-sm">
              <span className="mb-1 block font-medium">Paid by</span>
              <select className={inputCls} value={f.paymentMethod} onChange={(e) => set("paymentMethod", e.target.value as Method)}>
                {PAYMENT_METHODS.map((m) => (
                  <option key={m} value={m}>{paymentMethodLabel[m]}</option>
                ))}
              </select>
            </label>
          </div>
          <dl className="space-y-1 border-t border-gray-100 pt-4 text-sm">
            <div className="flex justify-between"><dt className="text-gray-500">Subtotal</dt><dd>{tk(subtotal)}</dd></div>
            <div className="flex justify-between"><dt className="text-gray-500">Delivery</dt><dd>{deliveryCharge ? tk(deliveryCharge) : "Free"}</dd></div>
            {discount > 0 && <div className="flex justify-between"><dt className="text-gray-500">Discount</dt><dd>−{tk(discount)}</dd></div>}
            <div className="flex justify-between text-base font-bold"><dt>Total</dt><dd>{tk(total)}</dd></div>
            {paidAmount > 0 && <div className="flex justify-between"><dt className="text-gray-500">Paid</dt><dd>{tk(paidAmount)}</dd></div>}
            <div className="flex justify-between font-semibold"><dt>Due</dt><dd>{tk(total - paidAmount)}</dd></div>
          </dl>
        </Card>

        {state?.error && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{state.error}</p>}
        <div className="flex gap-2">
          <button disabled={pending || lines.length === 0} className={`${btnPrimary} flex-1 py-2.5`}>
            {pending ? "Saving..." : "Create order"}
          </button>
          <Link href="/admin/orders" className={btnGhost}>Cancel</Link>
        </div>
      </aside>
    </form>
  );
}

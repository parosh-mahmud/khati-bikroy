"use client";

import { useActionState } from "react";
import { updateCustomer } from "@/app/admin/customer-actions";
import { delivery } from "@/lib/site";
import { btnPrimary, inputCls } from "./AdminUI";

type Customer = { id: string; name: string; phone: string; address: string; area: string; note: string | null };

export function CustomerForm({ customer: c }: { customer: Customer }) {
  const [state, action, pending] = useActionState(updateCustomer, undefined);
  return (
    <form action={action} className="space-y-3 text-sm">
      <input type="hidden" name="id" value={c.id} />
      <label className="block">
        <span className="mb-1 block font-medium">Name</span>
        <input name="name" defaultValue={c.name} required className={inputCls} />
      </label>
      <label className="block">
        <span className="mb-1 block font-medium">Phone</span>
        <input name="phone" type="tel" defaultValue={c.phone} required className={inputCls} />
      </label>
      <label className="block">
        <span className="mb-1 block font-medium">Address</span>
        <textarea name="address" rows={2} defaultValue={c.address} required className={inputCls} />
      </label>
      <label className="block">
        <span className="mb-1 block font-medium">Delivery area</span>
        <select name="area" defaultValue={c.area} className={inputCls}>
          {Object.entries(delivery).map(([key, d]) => (
            <option key={key} value={key}>{d.labelBn} · {d.labelEn}</option>
          ))}
        </select>
      </label>
      <label className="block">
        <span className="mb-1 block font-medium">Internal note</span>
        <textarea name="note" rows={2} maxLength={500} defaultValue={c.note ?? ""} placeholder="Only admins see this" className={inputCls} />
      </label>
      {state?.error && <p role="alert" className="text-clay">{state.error}</p>}
      {state?.ok && <p className="text-paddy">Saved ✓</p>}
      <button disabled={pending} className={btnPrimary}>{pending ? "Saving..." : "Save"}</button>
    </form>
  );
}

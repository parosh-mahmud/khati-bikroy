"use client";

import { useActionState } from "react";
import { deleteCategory, login, saveCategory, updateOrderStatus } from "@/app/admin/actions";
import { ART_KEYS } from "@/components/art/ProductArt";
import { ORDER_STATUSES, statusLabel } from "@/lib/site";
import { btnGhost, btnPrimary, inputCls } from "./AdminUI";

export function LoginForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState(login, undefined);
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="next" value={next} />
      <label className="block text-sm">
        <span className="mb-1 block font-medium">Email</span>
        <input name="email" type="email" required autoComplete="username" className={inputCls} />
      </label>
      <label className="block text-sm">
        <span className="mb-1 block font-medium">Password</span>
        <input name="password" type="password" required autoComplete="current-password" className={inputCls} />
      </label>
      {state?.error && <p className="text-sm text-clay">{state.error}</p>}
      <button disabled={pending} className={`${btnPrimary} w-full py-2.5`}>
        {pending ? "Signing in..." : "Sign in"}
      </button>
    </form>
  );
}

export function OrderStatusForm({ id, status, adminNote }: { id: string; status: string; adminNote: string | null }) {
  const [state, action, pending] = useActionState(updateOrderStatus, undefined);
  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="id" value={id} />
      <label className="block text-sm">
        <span className="mb-1 block font-medium">Status</span>
        <select name="status" defaultValue={status} className={inputCls}>
          {ORDER_STATUSES.map((s) => (
            <option key={s} value={s}>
              {statusLabel[s].en} · {statusLabel[s].bn}
            </option>
          ))}
        </select>
      </label>
      <label className="block text-sm">
        <span className="mb-1 block font-medium">Internal note</span>
        <textarea name="adminNote" rows={3} defaultValue={adminNote ?? ""} className={inputCls} placeholder="e.g. Courier: Pathao #12345" />
      </label>
      {state?.error && <p className="text-sm text-clay">{state.error}</p>}
      {state?.ok && <p className="text-sm text-paddy">Saved ✓</p>}
      <button disabled={pending} className={`${btnPrimary} w-full`}>
        {pending ? "Saving..." : "Update order"}
      </button>
    </form>
  );
}

type Cat = {
  id?: string;
  nameBn: string;
  nameEn: string;
  slug: string;
  taglineBn: string | null;
  art: string;
  sortOrder: number;
  isActive: boolean;
  productCount?: number;
};

export function CategoryForm({ category }: { category?: Cat }) {
  const [state, action, pending] = useActionState(saveCategory, undefined);
  const [delState, delAction, delPending] = useActionState(deleteCategory, undefined);
  const c = category;
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-4">
      <form action={action} className="grid gap-3 md:grid-cols-12 md:items-end">
        {c?.id && <input type="hidden" name="id" value={c.id} />}
        <label className="text-xs md:col-span-2">
          <span className="mb-1 block font-medium">Name (বাংলা)</span>
          <input name="nameBn" defaultValue={c?.nameBn} required className={inputCls} />
        </label>
        <label className="text-xs md:col-span-2">
          <span className="mb-1 block font-medium">Name (English)</span>
          <input name="nameEn" defaultValue={c?.nameEn} required className={inputCls} />
        </label>
        <label className="text-xs md:col-span-2">
          <span className="mb-1 block font-medium">Slug</span>
          <input name="slug" defaultValue={c?.slug} required className={inputCls} placeholder="e.g. honey" />
        </label>
        <label className="text-xs md:col-span-3">
          <span className="mb-1 block font-medium">Tagline (বাংলা)</span>
          <input name="taglineBn" defaultValue={c?.taglineBn ?? ""} className={inputCls} />
        </label>
        <label className="text-xs md:col-span-1">
          <span className="mb-1 block font-medium">Art</span>
          <select name="art" defaultValue={c?.art ?? "jar"} className={inputCls}>
            {ART_KEYS.map((k) => (
              <option key={k}>{k}</option>
            ))}
          </select>
        </label>
        <label className="text-xs md:col-span-1">
          <span className="mb-1 block font-medium">Order</span>
          <input name="sortOrder" type="number" defaultValue={c?.sortOrder ?? 0} className={inputCls} />
        </label>
        <label className="flex items-center gap-2 text-xs md:col-span-1">
          <input name="isActive" type="checkbox" defaultChecked={c?.isActive ?? true} className="accent-paddy" /> Active
        </label>
        <div className="flex gap-2 md:col-span-12">
          <button disabled={pending} className={btnPrimary}>
            {pending ? "Saving..." : c?.id ? "Save" : "Add category"}
          </button>
          {state?.ok && <span className="self-center text-sm text-paddy">Saved ✓</span>}
          {state?.error && <span className="self-center text-sm text-clay">{state.error}</span>}
          {delState?.error && <span className="self-center text-sm text-clay">{delState.error}</span>}
          {c?.id && (
            <span className="ml-auto self-center text-xs text-gray-500">{c.productCount ?? 0} products</span>
          )}
        </div>
      </form>
      {c?.id && (
        <form
          action={delAction}
          onSubmit={(e) => {
            if (!confirm(`Delete category "${c.nameEn}"?`)) e.preventDefault();
          }}
          className="mt-2"
        >
          <input type="hidden" name="id" value={c.id} />
          <button disabled={delPending} className={`${btnGhost} text-clay`}>
            Delete
          </button>
        </form>
      )}
    </div>
  );
}

export function ConfirmSubmit({ children, message, className }: { children: React.ReactNode; message: string; className?: string }) {
  return (
    <button
      className={className}
      onClick={(e) => {
        if (!confirm(message)) e.preventDefault();
      }}
    >
      {children}
    </button>
  );
}

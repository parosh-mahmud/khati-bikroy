"use client";

import { useActionState, useState } from "react";
import { type ActionState, deleteCategory, login, saveCategory, updateOrderPayment, updateOrderStatus } from "@/app/admin/actions";
import { ART_KEYS, ProductArt } from "@/components/art/ProductArt";
import { ORDER_STATUSES, PAYMENT_METHODS, paymentMethodLabel, statusLabel } from "@/lib/site";
import { uploadSquarePhoto } from "@/lib/square-photo";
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

export function PaymentForm({ id, total, paidAmount, paymentMethod }: { id: string; total: number; paidAmount: number; paymentMethod: string }) {
  const [state, action, pending] = useActionState(updateOrderPayment, undefined);
  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="id" value={id} />
      <label className="block text-sm">
        <span className="mb-1 block font-medium">Total paid so far (৳)</span>
        <input key={paidAmount} name="paidAmount" inputMode="numeric" defaultValue={paidAmount} className={inputCls} />
      </label>
      <label className="block text-sm">
        <span className="mb-1 block font-medium">Paid by</span>
        <select key={paymentMethod} name="paymentMethod" defaultValue={paymentMethod} className={inputCls}>
          {PAYMENT_METHODS.map((m) => (
            <option key={m} value={m}>{paymentMethodLabel[m]}</option>
          ))}
        </select>
      </label>
      {state?.error && <p role="alert" className="text-sm text-clay">{state.error}</p>}
      {state?.ok && <p className="text-sm text-paddy">Saved ✓</p>}
      <button disabled={pending} className={`${btnPrimary} w-full`}>
        {pending ? "Saving..." : "Save payment"}
      </button>
      {paidAmount < total && (
        <button name="payAll" value={total} disabled={pending} className={`${btnGhost} w-full`}>
          Mark fully paid (৳{total.toLocaleString("en-IN")})
        </button>
      )}
    </form>
  );
}

type Cat = {
  id?: string;
  nameBn: string;
  nameEn: string;
  slug: string;
  parentId: string | null;
  taglineBn: string | null;
  imageUrl: string | null;
  art: string;
  sortOrder: number;
  isActive: boolean;
  inMenu?: boolean;
  productCount?: number;
};

export function CategoryForm({
  category,
  parents,
  parentId = null,
}: {
  category?: Cat;
  /** categories this one may sit under */
  parents: { id: string; nameBn: string; nameEn: string }[];
  /** preselected parent for a new subcategory */
  parentId?: string | null;
}) {
  const [imageUrl, setImageUrl] = useState(category?.imageUrl ?? "");
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [state, action, pending] = useActionState(async (prev: ActionState, formData: FormData) => {
    const result = await saveCategory(prev, formData);
    if (result?.ok && !category?.id) setImageUrl(""); // ready for the next new category
    return result;
  }, undefined);

  async function upload(file: File | undefined) {
    if (!file) return;
    setUploading(true);
    setUploadError("");
    try {
      setImageUrl(await uploadSquarePhoto(file, "cover")); // shown in a circle, so fill it
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : "Upload failed");
    }
    setUploading(false);
  }

  const [delState, delAction, delPending] = useActionState(deleteCategory, undefined);
  const c = category;
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-4">
      <form action={action} className="grid grid-cols-2 items-end gap-3 md:grid-cols-12">
        {c?.id && <input type="hidden" name="id" value={c.id} />}
        <input type="hidden" name="imageUrl" value={imageUrl} />
        <div className="flex flex-wrap items-center gap-3 text-xs max-md:col-span-2 md:col-span-12">
          <span className="grid h-16 w-16 shrink-0 place-items-center overflow-hidden rounded-full bg-white ring-1 ring-black/10">
            {imageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={imageUrl} alt="" className="h-full w-full object-cover" />
            ) : (
              <ProductArt art={c?.art ?? "jar"} backdrop={false} className="h-[76%] w-[76%]" />
            )}
          </span>
          <label className={`${btnGhost} cursor-pointer focus-within:ring-2 focus-within:ring-paddy/40`}>
            {uploading ? "Uploading..." : imageUrl ? "Change picture" : "Add picture"}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif"
              className="sr-only"
              disabled={uploading}
              onChange={(e) => {
                const file = e.target.files?.[0];
                e.target.value = ""; // allow picking the same file again
                void upload(file);
              }}
            />
          </label>
          {imageUrl && (
            <button type="button" className={`${btnGhost} text-clay`} onClick={() => setImageUrl("")}>
              Remove picture
            </button>
          )}
          <span role="status">
            {uploadError ? (
              <span className="text-clay">{uploadError}</span>
            ) : imageUrl !== (c?.imageUrl ?? "") ? (
              <span className="font-medium">Picture not saved yet. Press “{c?.id ? "Save" : parentId ? "Add subcategory" : "Add category"}”.</span>
            ) : (
              !imageUrl && <span className="text-gray-500">Best: square, 600 × 600 px or larger, with the product in the middle. It fills a circle. Without a picture, the drawing is shown.</span>
            )}
          </span>
        </div>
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
          <input name="slug" defaultValue={c?.slug} required className={inputCls} placeholder="e.g. fish" />
        </label>
        <label className="text-xs md:col-span-2">
          <span className="mb-1 block font-medium">Inside category</span>
          <select name="parentId" defaultValue={c?.parentId ?? parentId ?? ""} className={inputCls}>
            <option value="">— Main category —</option>
            {parents.filter((p) => p.id !== c?.id).map((p) => (
              <option key={p.id} value={p.id}>{p.nameBn} · {p.nameEn}</option>
            ))}
          </select>
        </label>
        <label className="text-xs max-md:col-span-2 md:col-span-4">
          <span className="mb-1 block font-medium">Tagline (বাংলা)</span>
          <input name="taglineBn" defaultValue={c?.taglineBn ?? ""} className={inputCls} />
        </label>
        <label className="text-xs md:col-span-2">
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
        <label className="flex items-center gap-2 py-2 text-xs md:col-span-1">
          <input name="isActive" type="checkbox" defaultChecked={c?.isActive ?? true} className="accent-paddy" /> Active
        </label>
        {(c?.parentId ?? parentId) && (
          <label className="flex items-center gap-2 py-2 text-xs md:col-span-3">
            <input name="inMenu" type="checkbox" defaultChecked={c?.inMenu ?? false} className="accent-paddy" /> Show in menu bar too
          </label>
        )}
        <div className="flex flex-wrap gap-2 max-md:col-span-2 md:col-span-12">
          <button disabled={pending || uploading} className={btnPrimary}>
            {pending ? "Saving..." : c?.id ? "Save" : parentId ? "Add subcategory" : "Add category"}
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

export function PrintButton() {
  return (
    <button type="button" className={btnPrimary} onClick={() => window.print()}>
      Print / Save PDF
    </button>
  );
}

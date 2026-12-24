"use client";

import { startTransition, useActionState, useState } from "react";
import { deleteBanner, saveBanner } from "@/app/admin/banner-actions";
import { BannerTitle } from "@/components/shop/BannerTitle";
import { bannerSlot, type BannerSlot } from "@/lib/banners";
import { shrinkPhoto } from "@/lib/shrink-photo";
import { btnGhost, btnPrimary, inputCls } from "./AdminUI";

type Banner = {
  id: string;
  imageUrl: string;
  title: string;
  showTitle: boolean;
  href: string | null;
  sortOrder: number;
  isActive: boolean;
};

export function BannerForm({
  slot,
  banner,
  links,
  photos,
}: {
  slot: BannerSlot;
  banner?: Banner;
  /** store pages the banner can open */
  links: { href: string; label: string }[];
  photos: { id: string; url: string; name: string; href: string }[];
}) {
  const [state, save, pending] = useActionState(saveBanner, undefined);
  const [delState, remove, deleting] = useActionState(deleteBanner, undefined);
  const [f, setF] = useState({
    imageUrl: banner?.imageUrl ?? "",
    title: banner?.title ?? "",
    showTitle: banner?.showTitle ?? false,
    href: banner?.href ?? "",
    sortOrder: String(banner?.sortOrder ?? 0),
    isActive: banner?.isActive ?? true,
  });
  const [picking, setPicking] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [edited, setEdited] = useState(false);

  const set = (patch: Partial<typeof f>) => {
    setF((p) => ({ ...p, ...patch }));
    setEdited(true);
  };

  async function upload(file: File | undefined) {
    if (!file) return;
    setUploading(true);
    setUploadError("");
    try {
      const body = new FormData();
      body.append("file", await shrinkPhoto(file, 2400, 0.9));
      const res = await fetch("/api/admin/upload", { method: "POST", body });
      const data = await res.json().catch(() => ({}));
      if (res.ok) set({ imageUrl: data.url });
      else setUploadError(data.error ?? "Upload failed");
    } catch {
      setUploadError("Upload failed. Check your connection and try again.");
    } finally {
      setUploading(false);
    }
  }

  const missingLink = f.href && !links.some((l) => l.href === f.href);
  const error = uploadError || state?.error || delState?.error;

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-4">
      <form
        // submitted by hand: a form action would reset the checkboxes and list after saving
        onSubmit={(e) => {
          e.preventDefault();
          setEdited(false);
          startTransition(() => save({ ...f, id: banner?.id, slot, sortOrder: Number(f.sortOrder) || 0 }));
        }}
        className="grid gap-4 lg:grid-cols-[minmax(0,380px)_1fr]"
      >
        <div>
          <div className={`relative overflow-hidden rounded-xl bg-gray-100 ${bannerSlot[slot].aspect} ${f.isActive ? "" : "opacity-50"}`}>
            {f.imageUrl ? (
              <>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={f.imageUrl} alt={f.title} className="absolute inset-0 h-full w-full object-cover" />
                {f.showTitle && f.title && <BannerTitle title={f.title} />}
              </>
            ) : (
              <p className="grid h-full place-items-center text-xs text-gray-500">{banner ? "No picture" : `New ${bannerSlot[slot].label.toLowerCase()}`}</p>
            )}
          </div>
          <div className="mt-2 flex flex-wrap gap-2">
            <label className={`${btnGhost} cursor-pointer focus-within:ring-2 focus-within:ring-paddy/40`}>
              {uploading ? "Uploading..." : "Upload graphic"}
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
            <button type="button" className={btnGhost} aria-expanded={picking} onClick={() => setPicking((p) => !p)}>
              Use product photo
            </button>
          </div>
        </div>

        <div className="space-y-3">
          {picking &&
            (photos.length ? (
              <div className="grid max-h-56 grid-cols-3 gap-2 overflow-y-auto rounded-lg bg-gray-50 p-2 sm:grid-cols-5">
                {photos.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    className="rounded-lg p-1 text-left text-[11px] hover:bg-paddy-light"
                    onClick={() => {
                      set({ imageUrl: p.url, title: p.name, href: p.href, showTitle: true });
                      setPicking(false);
                    }}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={p.url} alt="" loading="lazy" className="aspect-square w-full rounded object-cover" />
                    <span className="mt-1 block truncate">{p.name}</span>
                  </button>
                ))}
              </div>
            ) : (
              <p className="rounded-lg bg-gray-50 p-3 text-xs text-gray-600">No product has a photo yet. Add photos on the Products page first.</p>
            ))}

          <label className="block text-xs">
            <span className="mb-1 block font-medium">Title (বাংলা) *</span>
            <input className={inputCls} value={f.title} maxLength={120} required onChange={(e) => set({ title: e.target.value })} placeholder="যেমন: তাজা মাছ, আজই অর্ডার করুন" />
          </label>
          <label className="flex items-center gap-2 text-xs">
            <input type="checkbox" className="accent-paddy" checked={f.showTitle} onChange={(e) => set({ showTitle: e.target.checked })} />
            Write the title on the picture (leave off if your graphic already has writing)
          </label>
          <div className="grid gap-3 sm:grid-cols-[1fr_90px]">
            <label className="block text-xs">
              <span className="mb-1 block font-medium">Opens page</span>
              <select className={inputCls} value={f.href} onChange={(e) => set({ href: e.target.value })}>
                <option value="">Nothing (picture only)</option>
                {missingLink && <option value={f.href}>⚠ Hidden or deleted: {f.href}</option>}
                {links.map((l) => (
                  <option key={l.href} value={l.href}>{l.label}</option>
                ))}
              </select>
            </label>
            <label className="block text-xs">
              <span className="mb-1 block font-medium">Order</span>
              <input type="number" className={inputCls} value={f.sortOrder} onChange={(e) => set({ sortOrder: e.target.value })} />
            </label>
          </div>
          <label className="flex items-center gap-2 text-xs">
            <input type="checkbox" className="accent-paddy" checked={f.isActive} onChange={(e) => set({ isActive: e.target.checked })} />
            Active (visible in store)
          </label>
          <div className="flex flex-wrap items-center gap-2">
            <button disabled={pending || uploading || !f.imageUrl} className={btnPrimary}>
              {pending ? "Saving..." : banner ? "Save" : "Add banner"}
            </button>
            {banner && (
              <button
                type="button"
                disabled={deleting}
                className={`${btnGhost} text-clay`}
                onClick={() => {
                  if (confirm(`Delete banner "${banner.title}"?`)) startTransition(() => remove(banner.id));
                }}
              >
                Delete
              </button>
            )}
            <span role="status" className="text-sm">
              {error ? <span className="text-clay">{error}</span> : edited ? <span className="text-gray-500">Not saved yet</span> : state?.ok ? <span className="text-paddy">Saved ✓</span> : null}
            </span>
          </div>
        </div>
      </form>
    </div>
  );
}

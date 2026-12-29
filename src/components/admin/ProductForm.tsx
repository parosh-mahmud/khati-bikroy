"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { saveProduct, type ProductPayload } from "@/app/admin/actions";
import { formatSize, parseSize } from "@/lib/order-summary";
import { ART_KEYS, ProductArt } from "@/components/art/ProductArt";
import { slugify } from "@/lib/format";
import { nextSize } from "@/lib/next-size";
import { PHOTO_SIDE, uploadSquarePhoto } from "@/lib/square-photo";
import { btnGhost, btnPrimary, Card, inputCls } from "./AdminUI";
import { RichTextEditor } from "./RichTextEditor";

type Variant = { id?: string; label: string; price: string; comparePrice: string; stock: string };
type Img = { url: string; alt: string };

export type ProductFormValue = {
  id?: string;
  nameBn: string;
  nameEn: string;
  slug: string;
  categoryId: string;
  summaryBn: string;
  descriptionBn: string;
  brand: string;
  art: string;
  artColor: string;
  isFeatured: boolean;
  isActive: boolean;
  sortOrder: number;
  variants: { id?: string; label: string; price: number; comparePrice: number | null; stock: number }[];
  images: { url: string; alt: string | null }[];
};

export function ProductForm({
  initial,
  categories,
}: {
  initial?: ProductFormValue;
  categories: { id: string; nameBn: string; nameEn: string }[];
}) {
  const [state, action, pending] = useActionState(saveProduct, undefined);
  const [f, setF] = useState({
    nameBn: initial?.nameBn ?? "",
    nameEn: initial?.nameEn ?? "",
    slug: initial?.slug ?? "",
    categoryId: initial?.categoryId ?? categories[0]?.id ?? "",
    summaryBn: initial?.summaryBn ?? "",
    descriptionBn: initial?.descriptionBn ?? "",
    brand: initial?.brand ?? "",
    art: initial?.art ?? "jar",
    artColor: initial?.artColor ?? "#C4532E",
    isFeatured: initial?.isFeatured ?? false,
    isActive: initial?.isActive ?? true,
    sortOrder: String(initial?.sortOrder ?? 0),
  });
  const [slugTouched, setSlugTouched] = useState(Boolean(initial?.slug));
  const [variants, setVariants] = useState<Variant[]>(
    initial?.variants.map((v) => ({
      id: v.id,
      label: v.label,
      price: String(v.price),
      comparePrice: v.comparePrice ? String(v.comparePrice) : "",
      stock: String(v.stock),
    })) ?? [{ label: "১ কেজি", price: "", comparePrice: "", stock: "100" }],
  );
  const [images, setImages] = useState<Img[]>(initial?.images.map((i) => ({ url: i.url, alt: i.alt ?? "" })) ?? []);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const photosChanged = images.map((i) => i.url).join() !== (initial?.images ?? []).map((i) => i.url).join();

  const set = <K extends keyof typeof f>(k: K, v: (typeof f)[K]) => setF((p) => ({ ...p, [k]: v }));

  const payload: ProductPayload = {
    id: initial?.id,
    ...f,
    sortOrder: Number(f.sortOrder) || 0,
    variants: variants.map((v) => ({
      id: v.id,
      label: v.label,
      price: Number(v.price),
      comparePrice: v.comparePrice ? Number(v.comparePrice) : null,
      stock: Number(v.stock || 0),
    })),
    images,
  };

  async function upload(files: File[]) {
    if (!files.length) return;
    setUploading(true);
    setUploadError("");
    for (const file of files) {
      try {
        const url = await uploadSquarePhoto(file);
        setImages((p) => [...p, { url, alt: f.nameBn }]);
      } catch (err) {
        setUploadError(`${file.name}: ${err instanceof Error ? err.message : "Upload failed"}`);
      }
    }
    setUploading(false);
  }

  return (
    <form action={action} className="grid gap-6 lg:grid-cols-[1fr_320px]">
      <input type="hidden" name="payload" value={JSON.stringify(payload)} />

      <div className="space-y-6">
        <Card>
          <h2 className="mb-4 font-semibold">Basic info</h2>
          <div className="grid gap-4 md:grid-cols-2">
            <label className="text-sm">
              <span className="mb-1 block font-medium">Name (বাংলা) *</span>
              <input className={inputCls} value={f.nameBn} onChange={(e) => {
                set("nameBn", e.target.value);
                if (!slugTouched && !f.nameEn.trim()) set("slug", slugify(e.target.value));
              }} required />
            </label>
            <label className="text-sm">
              <span className="mb-1 block font-medium">Name (English, optional)</span>
              <input
                className={inputCls}
                value={f.nameEn}
                onChange={(e) => {
                  set("nameEn", e.target.value);
                  if (!slugTouched) set("slug", slugify(e.target.value.trim() || f.nameBn));
                }}
              />
            </label>
            <label className="text-sm">
              <span className="mb-1 block font-medium">URL slug *</span>
              <input
                className={inputCls}
                value={f.slug}
                onChange={(e) => {
                  setSlugTouched(true);
                  set("slug", e.target.value);
                }}
                required
              />
              <span className="mt-1 block text-xs text-gray-500">/product/{f.slug || "..."}</span>
            </label>
            <label className="text-sm">
              <span className="mb-1 block font-medium">Category *</span>
              <select className={inputCls} value={f.categoryId} onChange={(e) => set("categoryId", e.target.value)}>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nameBn} · {c.nameEn}
                  </option>
                ))}
              </select>
            </label>
            <label className="text-sm">
              <span className="mb-1 block font-medium">Brand (ব্র্যান্ড, optional)</span>
              <input className={inputCls} value={f.brand} maxLength={60} onChange={(e) => set("brand", e.target.value)} placeholder="যেমন: খাঁটি বিক্রয়" />
            </label>
            <label className="text-sm">
              <span className="mb-1 block font-medium">Sort order</span>
              <input type="number" className={inputCls} value={f.sortOrder} onChange={(e) => set("sortOrder", e.target.value)} />
            </label>
          </div>
          <label className="mt-4 block text-sm">
            <span className="mb-1 block font-medium">Short summary (বাংলা)</span>
            <input className={inputCls} value={f.summaryBn} onChange={(e) => set("summaryBn", e.target.value)} />
          </label>
          <div className="mt-4 text-sm">
            <span className="mb-1 block font-medium">Description (বাংলা)</span>
            <RichTextEditor label="Description" initialHtml={f.descriptionBn} onChange={(html) => set("descriptionBn", html)} />
          </div>
        </Card>

        <Card>
          <h2 className="mb-4 font-semibold">Sizes & prices (৳)</h2>
          <div className="space-y-3">
            {variants.map((v, i) => (
              <div key={v.id ?? `new-${i}`} className="grid grid-cols-2 gap-2 md:grid-cols-[2fr_1fr_1fr_1fr_auto] md:items-end">
                {(
                  [
                    ["label", "Size label", "১ কেজি"],
                    ["price", "Price", "450"],
                    ["comparePrice", "Old price", "optional"],
                    ["stock", "Stock", "100"],
                  ] as const
                ).map(([key, label, ph]) => (
                  <label key={key} className="text-xs">
                    <span className="mb-1 block font-medium">{label}</span>
                    <input
                      className={inputCls}
                      value={v[key]}
                      placeholder={ph}
                      inputMode={key === "label" ? undefined : "numeric"}
                      onChange={(e) => setVariants((p) => p.map((x, j) => (j === i ? { ...x, [key]: e.target.value } : x)))}
                    />
                    {key === "label" && v.label.trim() && (
                      <span className={`mt-1 block ${parseSize(v.label) ? "text-gray-500" : "text-clay"}`}>
                        {parseSize(v.label) ? `Buying list counts ${formatSize(v.label, 1)}` : "Start with an amount, like ১ কেজি or ৫০০ গ্রাম, so the buying list can add it up"}
                      </span>
                    )}
                  </label>
                ))}
                <button
                  type="button"
                  disabled={variants.length === 1}
                  onClick={() => setVariants((p) => p.filter((_, j) => j !== i))}
                  className={`${btnGhost} text-clay disabled:opacity-40`}
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <button
              type="button"
              className={btnGhost}
              onClick={() => setVariants((p) => [...p, { ...nextSize(p), stock: p.at(-1)?.stock || "100" }])}
            >
              + Add {nextSize(variants).label || "size"}
            </button>
            <p className="text-xs text-gray-500">Adds the next size and works out its price. You can change both.</p>
          </div>
        </Card>

        <Card>
          <h2 className="mb-1 font-semibold">Photos</h2>
          <p className="mb-4 text-xs text-gray-500">JPG/PNG/WEBP, any shape. Every photo is sized to a {PHOTO_SIDE} × {PHOTO_SIDE} square automatically, with nothing cut off. First photo is the main image. Without photos the illustration is shown.</p>
          <div className="grid grid-cols-3 gap-3 md:grid-cols-5">
            {images.map((img, i) => (
              <div key={img.url + i} className="group relative aspect-square overflow-hidden rounded-lg bg-gray-100">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={img.url} alt={img.alt} className="h-full w-full object-cover" />
                {i === 0 && <span className="absolute left-1 top-1 rounded bg-paddy px-1.5 text-[10px] text-white">Main</span>}
                <div className="absolute inset-x-0 bottom-0 flex justify-between bg-black/60 p-1 text-[11px] text-white md:opacity-0 md:group-hover:opacity-100">
                  <button
                    type="button"
                    disabled={i === 0}
                    onClick={() => setImages((p) => [p[i], ...p.filter((_, j) => j !== i)])}
                  >
                    Make main
                  </button>
                  <button type="button" onClick={() => setImages((p) => p.filter((_, j) => j !== i))}>
                    Remove
                  </button>
                </div>
              </div>
            ))}
            <label className="grid aspect-square cursor-pointer place-items-center rounded-lg border-2 border-dashed border-gray-300 text-center text-xs text-gray-500 hover:border-paddy">
              {uploading ? "Uploading..." : "+ Upload"}
              <input type="file" accept="image/jpeg,image/png,image/webp,image/avif" multiple className="hidden"
                onChange={(e) => {
                  const files = Array.from(e.target.files ?? []);
                  e.target.value = ""; // allow picking the same photo again
                  void upload(files);
                }}
              />
            </label>
          </div>
          {uploadError && <p role="alert" className="mt-2 text-sm text-clay">{uploadError}</p>}
          {photosChanged && !uploading && (
            <p role="status" className="mt-3 rounded-lg bg-turmeric/20 px-3 py-2 text-sm font-medium">
              Photo changes are not in the store yet. Press “{initial?.id ? "Save changes" : "Create product"}”.
            </p>
          )}
        </Card>
      </div>

      <aside className="space-y-6">
        <Card>
          <h2 className="mb-3 font-semibold">Visibility</h2>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={f.isActive} onChange={(e) => set("isActive", e.target.checked)} className="accent-paddy" />
            Active (visible in store)
          </label>
          <label className="mt-2 flex items-center gap-2 text-sm">
            <input type="checkbox" checked={f.isFeatured} onChange={(e) => set("isFeatured", e.target.checked)} className="accent-paddy" />
            Best seller (show on home)
          </label>
        </Card>

        <Card>
          <h2 className="mb-3 font-semibold">Fallback illustration</h2>
          <div className="mx-auto aspect-square w-40 rounded-xl bg-cream">
            <ProductArt art={f.art} color={f.artColor} className="h-full w-full" />
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <select className={inputCls} value={f.art} onChange={(e) => set("art", e.target.value)}>
              {ART_KEYS.map((k) => (
                <option key={k}>{k}</option>
              ))}
            </select>
            <input type="color" className="h-9 w-full cursor-pointer rounded-lg border border-gray-300" value={f.artColor} onChange={(e) => set("artColor", e.target.value)} />
          </div>
        </Card>

        {state?.error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{state.error}</p>}
        <div className="flex gap-2">
          <button disabled={pending || uploading} className={`${btnPrimary} flex-1 py-2.5`}>
            {pending ? "Saving..." : initial?.id ? "Save changes" : "Create product"}
          </button>
          <Link href="/admin/products" className={btnGhost}>
            Cancel
          </Link>
        </div>
      </aside>
    </form>
  );
}

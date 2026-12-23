"use client";

import { useRef, useState } from "react";
import { ProductArt } from "@/components/art/ProductArt";
import { bn, discountPercent, taka } from "@/lib/format";
import { site, whatsappLink } from "@/lib/site";
import { AddToCartButton } from "./AddToCartButton";
import { Icon, WhatsAppIcon } from "./Misc";
import { OrderForm } from "./OrderForm";
import { ProductImage } from "./ProductImage";

export type DetailProduct = {
  id: string;
  slug: string;
  nameBn: string;
  nameEn: string;
  summaryBn: string | null;
  descriptionBn: string | null;
  origin: string | null;
  art: string;
  artColor: string;
  categoryNameBn: string;
  images: { url: string; alt: string | null }[];
  variants: { id: string; label: string; price: number; comparePrice: number | null; stock: number }[];
};

const steps = [
  { icon: "clipboard", title: "অর্ডার গ্রহণ", when: "আজ" },
  { icon: "box", title: "প্যাকিং", when: "২৪ ঘণ্টার মধ্যে" },
  { icon: "truck", title: "ডেলিভারি", when: "১-৪ দিন" },
];

export function ProductDetail({ product }: { product: DetailProduct }) {
  const [vi, setVi] = useState(0);
  const [qty, setQty] = useState(1);
  const [img, setImg] = useState(0);
  const [tab, setTab] = useState<"desc" | "delivery">("desc");
  const dialogRef = useRef<HTMLDialogElement>(null);

  const v = product.variants[vi];
  const soldOut = !v || v.stock <= 0;
  const off = v ? discountPercent(v.price, v.comparePrice) : 0;
  const gallery = product.images.length > 0 ? product.images : null;

  const cartItem = v && {
    variantId: v.id,
    productId: product.id,
    slug: product.slug,
    nameBn: product.nameBn,
    nameEn: product.nameEn,
    label: v.label,
    price: v.price,
    comparePrice: v.comparePrice,
    image: product.images[0]?.url ?? null,
    art: product.art,
    artColor: product.artColor,
    maxQty: Math.max(v.stock, 0),
  };

  return (
    <div className="grid gap-8 lg:grid-cols-2 lg:gap-14">
      {/* Gallery */}
      <div>
        <div className="relative aspect-square overflow-hidden rounded-3xl bg-white ring-1 ring-sand-dark/50">
          {gallery ? (
            <ProductImage image={gallery[img].url} alt={gallery[img].alt ?? product.nameBn} art={product.art} artColor={product.artColor} sizes="(min-width:1024px) 50vw, 100vw" priority />
          ) : (
            <ProductArt art={product.art} color={product.artColor} className="h-full w-full" />
          )}
          {off > 0 && <span className="absolute left-4 top-4 rounded-full bg-clay px-3 py-1 text-sm font-bold text-white">-{bn(off)}%</span>}
        </div>
        {gallery && gallery.length > 1 && (
          <div className="mt-3 grid grid-cols-5 gap-3">
            {gallery.map((g, i) => (
              <button
                key={g.url}
                onClick={() => setImg(i)}
                className={`relative aspect-square overflow-hidden rounded-xl bg-white ring-2 ${i === img ? "ring-paddy" : "ring-transparent"}`}
                aria-label={`ছবি ${bn(i + 1)}`}
              >
                <ProductImage image={g.url} alt="" art={product.art} artColor={product.artColor} sizes="100px" />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Info */}
      <div>
        <p className="text-sm text-ink-soft">
          {product.categoryNameBn}
          {product.origin && <> · উৎস: <span className="font-semibold text-paddy">{product.origin}</span></>}
        </p>
        <h1 className="mt-2 text-3xl font-bold leading-tight md:text-4xl">
          {product.nameBn}
          <span className="block font-latin text-xl font-medium text-ink-soft md:text-2xl">{product.nameEn}</span>
        </h1>

        {v && (
          <div className="mt-5 flex items-center gap-3 border-b border-sand-dark pb-5">
            <span className="text-3xl font-bold text-clay">{taka(v.price)}</span>
            {v.comparePrice && v.comparePrice > v.price && (
              <>
                <span className="text-lg text-ink-soft line-through">{taka(v.comparePrice)}</span>
                <span className="rounded-full bg-turmeric/30 px-3 py-1 text-xs font-bold">সাশ্রয় {taka(v.comparePrice - v.price)}</span>
              </>
            )}
          </div>
        )}

        {product.summaryBn && <p className="mt-5 leading-relaxed text-ink-soft">{product.summaryBn}</p>}

        <div className="mt-6">
          <p className="mb-2 font-latin text-[11px] font-semibold uppercase tracking-[0.2em] text-ink-soft">Size · পরিমাণ</p>
          <div className="flex flex-wrap gap-2">
            {product.variants.map((x, i) => (
              <button
                key={x.id}
                onClick={() => {
                  setVi(i);
                  setQty(1);
                }}
                className={`rounded-xl border-2 px-4 py-2 text-left text-sm transition ${
                  i === vi ? "border-ink bg-white" : "border-sand-dark hover:border-ink-soft"
                } ${x.stock <= 0 ? "opacity-50" : ""}`}
              >
                <span className="block font-semibold">{x.label}</span>
                <span className="text-xs text-ink-soft">{x.stock <= 0 ? "স্টক শেষ" : taka(x.price)}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="mt-6 flex items-center gap-4">
          <p className="font-latin text-[11px] font-semibold uppercase tracking-[0.2em] text-ink-soft">Qty</p>
          <div className="flex h-11 items-center rounded-full border border-sand-dark bg-white">
            <button className="grid h-11 w-11 place-items-center" onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="কমান">
              <Icon name="minus" className="h-4 w-4" />
            </button>
            <span className="w-10 text-center font-semibold">{bn(qty)}</span>
            <button
              className="grid h-11 w-11 place-items-center disabled:opacity-40"
              onClick={() => setQty((q) => Math.min(v?.stock ?? 1, q + 1))}
              disabled={!v || qty >= v.stock}
              aria-label="বাড়ান"
            >
              <Icon name="plus" className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          {cartItem && <AddToCartButton item={cartItem} qty={qty} soldOut={soldOut} variant="outline" className="h-14" />}
          <button
            type="button"
            disabled={soldOut}
            onClick={() => dialogRef.current?.showModal()}
            className="h-14 rounded-xl bg-turmeric px-4 font-bold text-ink transition hover:bg-turmeric-dark disabled:opacity-50"
          >
            ক্যাশ অন ডেলিভারিতে অর্ডার করুন
          </button>
        </div>

        <p className="my-3 text-center text-xs text-ink-soft">— অথবা —</p>
        <div className="grid grid-cols-2 gap-3">
          <a href={`tel:${site.phone}`} className="flex h-12 items-center justify-center gap-2 rounded-xl bg-clay text-sm font-semibold text-white hover:bg-clay-dark">
            <Icon name="phone" className="h-4 w-4" /> ফোনে অর্ডার
          </a>
          <a
            href={whatsappLink(`আমি অর্ডার করতে চাই: ${product.nameBn} (${v?.label ?? ""}) × ${qty}`)}
            target="_blank"
            rel="noopener noreferrer"
            className="flex h-12 items-center justify-center gap-2 rounded-xl bg-whatsapp text-sm font-semibold text-white hover:brightness-95"
          >
            <WhatsAppIcon className="h-4 w-4" /> হোয়াটসঅ্যাপে অর্ডার
          </a>
        </div>

        {/* Delivery timeline */}
        <ol className="mt-6 grid grid-cols-3 rounded-2xl bg-white p-4 ring-1 ring-sand-dark/50">
          {steps.map((s, i) => (
            <li key={s.title} className="relative flex flex-col items-center text-center">
              {i > 0 && <span className="absolute right-1/2 top-4 h-px w-full -translate-x-5 border-t border-dashed border-sand-dark" />}
              <span className="relative grid h-9 w-9 place-items-center rounded-full bg-paddy-light text-paddy">
                <Icon name={s.icon} className="h-4 w-4" />
              </span>
              <span className="mt-2 text-xs text-ink-soft">{s.when}</span>
              <span className="text-sm font-semibold">{s.title}</span>
            </li>
          ))}
        </ol>

        {/* Tabs */}
        <div className="mt-6 rounded-2xl bg-white p-5 ring-1 ring-sand-dark/50">
          <div className="mb-4 flex gap-6 border-b border-sand-dark" role="tablist">
            {(
              [
                ["desc", "বিবরণ"],
                ["delivery", "ডেলিভারি ও রিটার্ন"],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                role="tab"
                aria-selected={tab === key}
                onClick={() => setTab(key)}
                className={`-mb-px border-b-2 pb-2 text-sm font-semibold ${tab === key ? "border-ink" : "border-transparent text-ink-soft"}`}
              >
                {label}
              </button>
            ))}
          </div>
          {tab === "desc" ? (
            <p className="whitespace-pre-line text-sm leading-relaxed text-ink-soft">{product.descriptionBn ?? product.summaryBn}</p>
          ) : (
            <ul className="list-disc space-y-1 pl-5 text-sm text-ink-soft">
              <li>যশোরের ভিতরে ১-২ দিন, যশোরের বাইরে ২-৪ দিনে ডেলিভারি।</li>
              <li>ডেলিভারিম্যানের সামনে পণ্য দেখে নিয়ে মূল্য পরিশোধ করুন।</li>
              <li>পণ্যে সমস্যা থাকলে সাথে সাথে ফেরত দিন — কোনো প্রশ্ন ছাড়াই।</li>
            </ul>
          )}
        </div>
      </div>

      {/* Quick COD order modal */}
      <dialog
        ref={dialogRef}
        className="m-auto w-[min(640px,calc(100%-2rem))] rounded-3xl bg-cream p-0 text-ink"
        onClick={(e) => {
          if (e.target === dialogRef.current) dialogRef.current?.close();
        }}
      >
        <div className="max-h-[90vh] overflow-y-auto p-5 md:p-8">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-2xl font-bold">অর্ডার করুন</h2>
            <button onClick={() => dialogRef.current?.close()} className="grid h-10 w-10 place-items-center rounded-full hover:bg-sand" aria-label="বন্ধ করুন">
              <Icon name="close" />
            </button>
          </div>
          {v && (
            <div className="mb-5 flex items-center gap-3 rounded-2xl bg-white p-3 ring-1 ring-sand-dark/50">
              <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-cream">
                <ProductImage image={product.images[0]?.url} alt={product.nameBn} art={product.art} artColor={product.artColor} sizes="56px" />
              </div>
              <div className="flex-1">
                <p className="font-semibold">{product.nameBn}</p>
                <p className="text-xs text-ink-soft">{v.label} · পরিমাণ {bn(qty)}</p>
              </div>
              <p className="font-bold">{taka(v.price * qty)}</p>
            </div>
          )}
          {v && <OrderForm items={[{ variantId: v.id, qty, price: v.price, nameBn: product.nameBn, label: v.label }]} />}
        </div>
      </dialog>
    </div>
  );
}

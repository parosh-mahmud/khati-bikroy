"use client";

import { useState } from "react";
import { ProductArt } from "@/components/art/ProductArt";
import { bn, discountPercent, taka } from "@/lib/format";
import { FREE_DELIVERY, site, whatsappLink } from "@/lib/site";
import { AddToCartButton } from "./AddToCartButton";
import { Icon, WhatsAppIcon } from "./Misc";
import { OrderNowButton } from "./OrderNowButton";
import { PhotoViewer } from "./PhotoViewer";
import { ProductImage } from "./ProductImage";

export type DetailProduct = {
  id: string;
  slug: string;
  nameBn: string;
  nameEn: string;
  summaryBn: string | null;
  /** already cleaned on the server */
  descriptionHtml: string;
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
  const [viewing, setViewing] = useState(false);
  const [tab, setTab] = useState<"desc" | "delivery">("desc");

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
            <button type="button" onClick={() => setViewing(true)} aria-label="ছবি বড় করে দেখুন" className="absolute inset-0 cursor-zoom-in">
              <ProductImage whole image={gallery[img].url} alt={gallery[img].alt || product.nameBn} art={product.art} artColor={product.artColor} sizes="(min-width:1024px) 50vw, 100vw" priority />
              <span className="absolute bottom-3 right-3 grid h-10 w-10 place-items-center rounded-full bg-white/90 text-ink shadow">
                <Icon name="expand" />
              </span>
            </button>
          ) : (
            <ProductArt art={product.art} color={product.artColor} className="h-full w-full" />
          )}
          {off > 0 && <span className="pointer-events-none absolute left-4 top-4 rounded-full bg-clay px-3 py-1 text-sm font-bold text-white">-{bn(off)}%</span>}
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
        {gallery && viewing && (
          <PhotoViewer
            photos={gallery.map((g) => ({ url: g.url, alt: g.alt || product.nameBn }))}
            index={img}
            onIndex={setImg}
            onClose={() => setViewing(false)}
          />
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
          {product.nameEn && <span className="block font-latin text-xl font-medium text-ink-soft md:text-2xl">{product.nameEn}</span>}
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

        {FREE_DELIVERY && (
          <p className="mt-4 inline-flex items-center gap-2 rounded-full bg-paddy-light px-4 py-2 text-sm font-bold text-paddy">
            <Icon name="truck" className="h-4 w-4" /> সারাদেশে ফ্রি ডেলিভারি
          </p>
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
          <OrderNowButton
            product={{ nameBn: product.nameBn, image: product.images[0]?.url ?? null, art: product.art, artColor: product.artColor, variants: product.variants }}
            variantId={v?.id}
            qty={qty}
            className="h-14 text-base font-bold"
          />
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
            product.descriptionHtml ? (
              <div className="rich-text text-sm text-ink-soft" dangerouslySetInnerHTML={{ __html: product.descriptionHtml }} />
            ) : (
              <p className="text-sm leading-relaxed text-ink-soft">{product.summaryBn}</p>
            )
          ) : (
            <ul className="list-disc space-y-1 pl-5 text-sm text-ink-soft">
              {FREE_DELIVERY && <li className="font-semibold text-paddy">সব অর্ডারে ডেলিভারি ফ্রি।</li>}
              <li>যশোরের ভিতরে ১-২ দিন, যশোরের বাইরে ২-৪ দিনে ডেলিভারি।</li>
              <li>ডেলিভারিম্যানের সামনে পণ্য দেখে নিয়ে মূল্য পরিশোধ করুন।</li>
              <li>পণ্যে সমস্যা থাকলে সাথে সাথে ফেরত দিন — কোনো প্রশ্ন ছাড়াই।</li>
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

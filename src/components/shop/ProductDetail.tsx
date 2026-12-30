"use client";

import { useEffect, useRef, useState } from "react";
import { ProductArt } from "@/components/art/ProductArt";
import { bn, taka } from "@/lib/format";
import { deliveryNote, site, whatsappLink } from "@/lib/site";
import { AddToCartButton } from "./AddToCartButton";
import { Icon, WhatsAppIcon } from "./Misc";
import { OrderNowButton } from "./OrderNowButton";
import { PhotoViewer } from "./PhotoViewer";
import { PriceLine } from "./Price";
import { ProductImage } from "./ProductImage";

export type DetailProduct = {
  id: string;
  slug: string;
  nameBn: string;
  nameEn: string;
  brand: string;
  /** already cleaned on the server */
  summaryHtml: string;
  art: string;
  artColor: string;
  images: { url: string; alt: string | null }[];
  variants: { id: string; label: string; price: number; comparePrice: number | null; stock: number }[];
};

const arrow = "absolute top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full text-paddy hover:bg-white/90 hover:shadow";

export function ProductDetail({ product }: { product: DetailProduct }) {
  const [vi, setVi] = useState(0);
  const [qty, setQty] = useState(1);
  const [img, setImg] = useState(0);
  const [viewing, setViewing] = useState(false);
  const buttons = useRef<HTMLDivElement>(null);
  const [showBar, setShowBar] = useState(false);

  // phones get a fixed order bar whenever the main order buttons are off screen
  useEffect(() => {
    const el = buttons.current;
    if (!el) return;
    const seen = new IntersectionObserver(([entry]) => setShowBar(!entry.isIntersecting));
    seen.observe(el);
    return () => seen.disconnect();
  }, []);

  const v = product.variants[vi];
  const soldOut = !v || v.stock <= 0;
  const gallery = product.images.length > 0 ? product.images : null;
  const count = product.images.length;
  const many = count > 1;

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

  const orderProduct = { nameBn: product.nameBn, image: product.images[0]?.url ?? null, art: product.art, artColor: product.artColor, variants: product.variants };

  return (
    <div className="grid gap-5 rounded-xl bg-white p-3 shadow-sm ring-1 ring-sand-dark/40 sm:p-5 lg:grid-cols-2 lg:gap-10 lg:p-6">
      {/* Gallery: small pictures down the left side on computers, under the big one on phones */}
      <div className={`relative min-w-0 self-start ${many ? "lg:pl-[92px]" : ""}`}>
        <div className="relative aspect-square overflow-hidden rounded-lg bg-white ring-1 ring-sand-dark/60">
          {gallery ? (
            <button type="button" onClick={() => setViewing(true)} aria-label="ছবি বড় করে দেখুন" className="absolute inset-0 cursor-zoom-in">
              <ProductImage whole image={gallery[img].url} alt={gallery[img].alt || product.nameBn} art={product.art} artColor={product.artColor} sizes="(min-width:1024px) 45vw, 100vw" priority />
              <span className="absolute bottom-3 right-3 grid h-10 w-10 place-items-center rounded-full bg-white/90 text-ink shadow">
                <Icon name="expand" />
              </span>
            </button>
          ) : (
            <ProductArt art={product.art} color={product.artColor} className="h-full w-full" />
          )}
          {many && (
            <>
              <button type="button" onClick={() => setImg((img + count - 1) % count)} aria-label="আগের ছবি" className={`${arrow} left-1.5`}>
                <Icon name="chevron" className="h-5 w-5 rotate-90" />
              </button>
              <button type="button" onClick={() => setImg((img + 1) % count)} aria-label="পরের ছবি" className={`${arrow} right-1.5`}>
                <Icon name="chevron" className="h-5 w-5 -rotate-90" />
              </button>
            </>
          )}
        </div>
        {many && (
          <div className="mt-2 flex gap-2 overflow-x-auto p-1 lg:absolute lg:inset-y-0 lg:left-0 lg:mt-0 lg:w-[84px] lg:flex-col lg:overflow-y-auto lg:overflow-x-hidden">
            {gallery!.map((g, i) => (
              <button
                key={g.url}
                type="button"
                onClick={() => setImg(i)}
                aria-current={i === img}
                className={`relative aspect-square w-16 shrink-0 overflow-hidden rounded-md bg-white lg:w-full ${i === img ? "ring-2 ring-turmeric" : "ring-1 ring-sand-dark/70 hover:ring-turmeric"}`}
                aria-label={`ছবি ${bn(i + 1)}`}
              >
                <ProductImage image={g.url} alt="" art={product.art} artColor={product.artColor} sizes="84px" />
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
      <div className="min-w-0">
        <h1 className="text-2xl font-semibold leading-snug md:text-[28px]">
          {product.nameBn}
          {product.nameEn && <span className="font-latin text-lg font-medium text-ink-soft md:text-xl"> | {product.nameEn}</span>}
        </h1>
        {v && <div className="mt-2"><PriceLine large price={v.price} comparePrice={v.comparePrice} /></div>}
        {product.summaryHtml && <div className="rich-text mt-3 border-t border-sand pt-3 text-sm text-ink-soft md:text-base" dangerouslySetInnerHTML={{ __html: product.summaryHtml }} />}

        <div className="mt-4 flex gap-4 border-t border-sand pt-4">
          <p className="w-16 shrink-0 pt-2.5 text-sm text-ink-soft">সাইজ:</p>
          <div className="flex flex-wrap gap-2">
            {product.variants.map((x, i) => (
              <button
                key={x.id}
                type="button"
                aria-pressed={i === vi}
                onClick={() => {
                  setVi(i);
                  setQty(1);
                }}
                className={`min-h-11 rounded-md border px-3.5 py-1.5 text-left text-sm transition ${
                  i === vi ? "border-paddy bg-paddy-light font-semibold ring-1 ring-paddy" : "border-sand-dark hover:border-paddy"
                } ${x.stock <= 0 ? "opacity-50" : ""}`}
              >
                {x.label}
                {x.stock <= 0 && <span className="block text-xs font-normal">স্টক শেষ</span>}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4 flex items-center gap-4">
          <p className="w-16 shrink-0 text-sm text-ink-soft">পরিমাণ:</p>
          <div className="flex h-11 items-center rounded-md border border-sand-dark bg-white">
            <button type="button" className="grid h-11 w-11 place-items-center disabled:opacity-40" onClick={() => setQty((q) => Math.max(1, q - 1))} disabled={qty <= 1} aria-label="কমান">
              <Icon name="minus" className="h-4 w-4" />
            </button>
            <span className="w-10 text-center font-semibold" aria-live="polite">{bn(qty)}</span>
            <button
              type="button"
              className="grid h-11 w-11 place-items-center disabled:opacity-40"
              onClick={() => setQty((q) => Math.min(v?.stock ?? 1, q + 1))}
              disabled={!v || qty >= v.stock}
              aria-label="বাড়ান"
            >
              <Icon name="plus" className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div ref={buttons} className="mt-5 grid grid-cols-2 gap-2 sm:gap-3">
          {cartItem && <AddToCartButton icon item={cartItem} qty={qty} soldOut={soldOut} className="h-12 rounded-md!" />}
          <OrderNowButton dark product={orderProduct} variantId={v?.id} qty={qty} className="h-12 rounded-md!" />
          <a
            href={whatsappLink(`আমি অর্ডার করতে চাই: ${product.nameBn} (${v?.label ?? ""}) × ${qty}`)}
            target="_blank"
            rel="noopener noreferrer"
            className="flex h-12 items-center justify-center gap-2 rounded-md bg-[#1a8f4c] text-sm font-semibold text-white hover:brightness-110"
          >
            <WhatsAppIcon className="h-5 w-5 shrink-0" />
            <span className="sm:hidden">হোয়াটসঅ্যাপ</span>
            <span className="hidden sm:inline">হোয়াটসঅ্যাপে অর্ডার</span>
          </a>
          <a href={`tel:${site.phone}`} className="flex h-12 items-center justify-center gap-2 rounded-md bg-[#233b8b] text-sm font-semibold text-white hover:brightness-110">
            <Icon name="phone" className="h-4 w-4 shrink-0" /> ফোনে অর্ডার
          </a>
        </div>

        <p className="mt-4 flex items-start gap-2 text-sm font-semibold text-paddy">
          <Icon name="truck" className="h-5 w-5 shrink-0" /> {deliveryNote}
        </p>
        <p className="mt-4 inline-flex max-w-full items-baseline gap-2 rounded-md px-4 py-3 text-sm ring-1 ring-sand-dark/70">
          <span className="font-semibold">ব্র্যান্ড:</span> <span className="min-w-0 truncate font-latin text-base font-bold text-paddy">{product.brand}</span>
        </p>
      </div>

      {/* hidden with visibility, not removed: the order popup it opens lives inside */}
      {cartItem && (
        <div
          className={`fixed inset-x-0 bottom-0 z-30 flex items-center gap-3 border-t border-sand-dark bg-white px-4 pb-[calc(0.625rem+env(safe-area-inset-bottom))] pt-2.5 shadow-[0_-4px_16px_rgb(0_0_0/0.08)] transition-transform duration-200 lg:hidden ${showBar ? "" : "invisible translate-y-full"}`}
        >
          <div className="min-w-0 shrink-0 leading-tight">
            <p className="text-lg font-semibold text-price">{taka(v.price * qty)}</p>
            <p className="max-w-24 truncate text-xs text-ink-soft">{v.label}{qty > 1 && <> × {bn(qty)}</>}</p>
          </div>
          <div className="grid flex-1 grid-cols-2 gap-2">
            <AddToCartButton item={cartItem} qty={qty} soldOut={soldOut} variant="outline" className="h-12" />
            <OrderNowButton product={orderProduct} variantId={v.id} qty={qty} className="h-12 font-bold" />
          </div>
        </div>
      )}
    </div>
  );
}

"use client";

import { useRef, useState } from "react";
import { bn, taka } from "@/lib/format";
import { Icon } from "./Misc";
import { OrderForm } from "./OrderForm";
import { ProductImage } from "./ProductImage";

type Product = {
  nameBn: string;
  image: string | null;
  art: string;
  artColor: string;
  variants: { id: string; label: string; price: number; stock: number }[];
};

type Props = {
  product: Product;
  /** size and quantity already picked on the product page */
  variantId?: string;
  qty?: number;
  /** green instead of yellow, beside a yellow cart button */
  dark?: boolean;
  className?: string;
};

/** Opens a one-product cash-on-delivery order, leaving the cart alone. */
export function OrderNowButton({ product, variantId, qty = 1, dark, className = "" }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const soldOut = product.variants.every((v) => v.stock <= 0);

  return (
    <>
      <button
        type="button"
        disabled={soldOut}
        onClick={() => {
          setOpen(true);
          dialogRef.current?.showModal();
        }}
        className={`flex h-11 w-full items-center justify-center rounded-xl text-sm font-semibold tracking-wide transition ${dark ? "bg-paddy-dark text-white hover:bg-paddy" : "bg-turmeric text-ink hover:bg-turmeric-dark"} disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
      >
        অর্ডার করুন
      </button>
      <dialog
        ref={dialogRef}
        aria-label={`${product.nameBn} অর্ডার করুন`}
        className="m-auto w-[min(640px,calc(100%-2rem))] rounded-3xl bg-cream max-sm:mb-0 max-sm:w-full max-sm:max-w-none max-sm:rounded-b-none p-0 text-left text-ink"
        onClose={() => setOpen(false)}
        onClick={(e) => {
          if (e.target === dialogRef.current) dialogRef.current?.close();
        }}
      >
        {open && <QuickOrder product={product} variantId={variantId} initialQty={qty} onClose={() => dialogRef.current?.close()} />}
      </dialog>
    </>
  );
}

function QuickOrder({ product, variantId, initialQty, onClose }: { product: Product; variantId?: string; initialQty: number; onClose: () => void }) {
  const inStock = product.variants.filter((v) => v.stock > 0);
  const [selected, setSelected] = useState(() => inStock.find((v) => v.id === variantId)?.id ?? inStock[0]?.id);
  const [qty, setQty] = useState(initialQty);
  const v = inStock.find((x) => x.id === selected);
  if (!v) return null;
  const maxQty = Math.min(v.stock, 50); // same limit as the order API
  const count = Math.min(qty, maxQty);

  return (
    <div className="max-h-[90dvh] overflow-y-auto overscroll-contain p-4 pb-[calc(1rem+env(safe-area-inset-bottom))] md:p-8">
      <div className="mb-5 flex items-center justify-between">
        <h2 className="text-2xl font-bold">অর্ডার করুন</h2>
        <button type="button" onClick={onClose} className="grid h-11 w-11 place-items-center rounded-full hover:bg-sand" aria-label="বন্ধ করুন">
          <Icon name="close" />
        </button>
      </div>
      <div className="mb-5 rounded-2xl bg-white p-3 ring-1 ring-sand-dark/50">
        <div className="flex items-center gap-3">
          <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-cream">
            <ProductImage image={product.image} alt="" art={product.art} artColor={product.artColor} sizes="56px" />
          </div>
          <p className="flex-1 font-semibold">{product.nameBn}</p>
          <p className="font-bold">{taka(v.price * count)}</p>
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2" role="group" aria-label="সাইজ">
            {inStock.map((x) => (
              <button
                key={x.id}
                type="button"
                aria-pressed={x.id === v.id}
                onClick={() => setSelected(x.id)}
                className={`rounded-lg border-2 px-3 py-2 text-sm ${x.id === v.id ? "border-paddy bg-paddy-light font-semibold" : "border-sand-dark"}`}
              >
                {x.label} · {taka(x.price)}
              </button>
            ))}
          </div>
          <div className="flex h-10 items-center rounded-full border border-sand-dark">
            <button type="button" className="grid h-10 w-10 place-items-center disabled:opacity-40" disabled={count <= 1} onClick={() => setQty(count - 1)} aria-label="কমান">
              <Icon name="minus" className="h-4 w-4" />
            </button>
            <span className="w-8 text-center font-semibold" aria-live="polite">{bn(count)}</span>
            <button type="button" className="grid h-10 w-10 place-items-center disabled:opacity-40" disabled={count >= maxQty} onClick={() => setQty(count + 1)} aria-label="বাড়ান">
              <Icon name="plus" className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
      <OrderForm items={[{ variantId: v.id, qty: count, price: v.price, nameBn: product.nameBn, label: v.label }]} />
    </div>
  );
}

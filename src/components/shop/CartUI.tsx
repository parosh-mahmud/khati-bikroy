"use client";

import Link from "next/link";
import { useEffect } from "react";
import { bn, taka } from "@/lib/format";
import { deliveryNote } from "@/lib/site";
import { cartCount, cartSubtotal, useCart, type CartItem } from "@/store/cart";
import { Icon } from "./Misc";
import { OrderForm } from "./OrderForm";
import { ProductImage } from "./ProductImage";

/** Loads the saved cart from localStorage once, after hydration. */
export function CartHydrator() {
  useEffect(() => {
    useCart.persist.rehydrate();
  }, []);
  return null;
}

/** Small dark "added to cart" toast, bottom-right. */
export function CartToast() {
  const lastAdded = useCart((s) => s.lastAdded);
  const dismiss = useCart((s) => s.dismissToast);

  useEffect(() => {
    if (!lastAdded) return;
    const t = setTimeout(dismiss, 3500);
    return () => clearTimeout(t);
  }, [lastAdded, dismiss]);

  if (!lastAdded) return null;
  const { item } = lastAdded;
  return (
    <div
      key={lastAdded.at}
      role="status"
      className="fixed inset-x-4 bottom-24 z-50 lg:bottom-4 flex items-center gap-3 rounded-2xl bg-ink p-3 pr-3 text-cream shadow-2xl sm:inset-x-auto sm:right-6 sm:w-96"
      style={{ animation: "toast-in 250ms ease-out" }}
    >
      <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-cream">
        <ProductImage image={item.image} alt={item.nameBn} art={item.art} artColor={item.artColor} sizes="48px" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold">কার্টে যোগ হয়েছে ✓</p>
        <p className="truncate text-xs opacity-80">
          {item.nameBn} ({item.label}) × {bn(item.qty)}
        </p>
      </div>
      <Link href="/cart" onClick={dismiss} className="shrink-0 rounded-full bg-turmeric px-4 py-2 text-xs font-bold text-ink">
        কার্ট দেখুন
      </Link>
    </div>
  );
}

/** Cart total on the right edge of the screen. Computers only; phones have the order bar. */
export function FloatingCart() {
  const items = useCart((s) => s.items);
  const hydrated = useCart((s) => s.hydrated);
  const shown = hydrated ? items : [];
  return (
    <Link
      href="/cart"
      aria-label={`কার্ট: ${bn(cartCount(shown))}টি পণ্য, ${taka(cartSubtotal(shown))}`}
      className="fixed right-0 top-1/3 z-30 hidden w-16 overflow-hidden rounded-l-lg text-center text-xs font-semibold shadow-lg xl:block print:hidden"
    >
      <span className="flex flex-col items-center gap-1 bg-turmeric px-1 py-2.5 text-ink">
        <Icon name="bag" className="h-6 w-6" /> {bn(cartCount(shown))}টি পণ্য
      </span>
      <span className="block bg-white px-1 py-2 text-price">{taka(cartSubtotal(shown))}</span>
    </Link>
  );
}

function QtyStepper({ item }: { item: CartItem }) {
  const setQty = useCart((s) => s.setQty);
  return (
    <div className="flex h-10 items-center rounded-full border border-sand-dark bg-white">
      <button className="grid h-10 w-10 place-items-center" onClick={() => setQty(item.variantId, item.qty - 1)} aria-label="কমান">
        <Icon name="minus" className="h-4 w-4" />
      </button>
      <span className="w-8 text-center text-sm font-semibold">{bn(item.qty)}</span>
      <button
        className="grid h-10 w-10 place-items-center disabled:opacity-40"
        disabled={item.qty >= item.maxQty}
        onClick={() => setQty(item.variantId, item.qty + 1)}
        aria-label="বাড়ান"
      >
        <Icon name="plus" className="h-4 w-4" />
      </button>
    </div>
  );
}

function EmptyCart() {
  return (
    <div className="rounded-3xl bg-sand px-6 py-16 text-center">
      <Icon name="bag" className="mx-auto h-12 w-12 text-ink-soft" />
      <p className="mt-4 text-xl font-semibold">আপনার কার্ট খালি</p>
      <p className="mt-1 text-sm text-ink-soft">দেশের খাঁটি পণ্যগুলো দেখে নিন</p>
      <Link href="/products" className="mt-6 inline-block rounded-full bg-paddy px-6 py-3 text-sm font-semibold text-cream">
        কেনাকাটা শুরু করুন
      </Link>
    </div>
  );
}

function CartLines({ editable = true }: { editable?: boolean }) {
  const items = useCart((s) => s.items);
  const remove = useCart((s) => s.remove);
  return (
    <ul className="divide-y divide-sand-dark/70">
      {items.map((item) => (
        <li key={item.variantId} className="flex gap-3 py-4 sm:gap-4">
          <Link href={`/product/${item.slug}`} className="relative h-16 w-16 shrink-0 sm:h-20 sm:w-20 overflow-hidden rounded-xl bg-white ring-1 ring-sand-dark/60">
            <ProductImage image={item.image} alt={item.nameBn} art={item.art} artColor={item.artColor} sizes="80px" />
          </Link>
          <div className="flex min-w-0 flex-1 flex-col justify-between gap-2">
            <div className="flex justify-between gap-2">
              <div className="min-w-0">
                <Link href={`/product/${item.slug}`} className="line-clamp-2 font-semibold">
                  {item.nameBn}
                </Link>
                <p className="text-xs text-ink-soft">{item.label} · {taka(item.price)}</p>
              </div>
              <p className="shrink-0 font-bold">{taka(item.price * item.qty)}</p>
            </div>
            {editable ? (
              <div className="flex items-center justify-between">
                <QtyStepper item={item} />
                <button onClick={() => remove(item.variantId)} className="-mr-2 flex h-10 items-center gap-1 px-2 text-sm text-ink-soft hover:text-clay">
                  <Icon name="trash" className="h-4 w-4" /> সরান
                </button>
              </div>
            ) : (
              <p className="text-xs text-ink-soft">পরিমাণ: {bn(item.qty)}</p>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}

export function CartView() {
  const items = useCart((s) => s.items);
  const hydrated = useCart((s) => s.hydrated);
  if (!hydrated) return <div className="h-64 animate-pulse rounded-3xl bg-sand" />;
  if (items.length === 0) return <EmptyCart />;
  const subtotal = cartSubtotal(items);

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_380px] lg:gap-8">
      <div className="rounded-3xl bg-white px-4 py-1 ring-1 ring-sand-dark/50 md:p-6">
        <CartLines />
      </div>
      <aside className="space-y-4 lg:sticky lg:top-36 lg:self-start">
        <p className="rounded-2xl bg-paddy-light p-4 text-sm font-bold">🚚 {deliveryNote}</p>
        <div className="rounded-3xl bg-white p-5 ring-1 md:p-6 ring-sand-dark/50">
          <div className="flex justify-between text-sm">
            <span className="text-ink-soft">সাবটোটাল</span>
            <span className="text-2xl font-bold">{taka(subtotal)}</span>
          </div>
          <p className="mt-1 text-xs text-ink-soft">চেকআউটে ডেলিভারি এলাকা বাছুন</p>
          <Link href="/checkout" className="mt-5 flex h-14 items-center justify-center rounded-xl bg-turmeric text-lg font-bold text-ink hover:bg-turmeric-dark">
            চেকআউট করুন →
          </Link>
          <Link href="/products" className="mt-2 block py-2 text-center text-sm text-ink-soft underline underline-offset-4">
            আরও কেনাকাটা করুন
          </Link>
        </div>
      </aside>
    </div>
  );
}

export function CheckoutView() {
  const items = useCart((s) => s.items);
  const hydrated = useCart((s) => s.hydrated);
  const clear = useCart((s) => s.clear);
  if (!hydrated) return <div className="h-96 animate-pulse rounded-3xl bg-sand" />;
  if (items.length === 0) return <EmptyCart />;

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_400px] lg:gap-8">
      <div className="rounded-3xl bg-white p-4 ring-1 ring-sand-dark/50 md:p-8">
        <h2 className="mb-6 text-xl font-bold">ডেলিভারি তথ্য</h2>
        <OrderForm
          items={items.map((i) => ({ variantId: i.variantId, qty: i.qty, price: i.price, nameBn: i.nameBn, label: i.label }))}
          onPlaced={clear}
        />
      </div>
      <aside className="rounded-3xl bg-white p-5 ring-1 ring-sand-dark/50 lg:sticky lg:top-36 lg:self-start">
        <h2 className="mb-2 font-bold">আপনার অর্ডার</h2>
        <CartLines editable={false} />
      </aside>
    </div>
  );
}

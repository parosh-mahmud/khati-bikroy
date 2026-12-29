"use client";

import Link from "next/link";
import { useState } from "react";
import { createPortal } from "react-dom";
import { cartCount, useCart } from "@/store/cart";
import { site } from "@/lib/site";
import { bn } from "@/lib/format";
import { Icon, Logo } from "./Misc";

type NavCat = { slug: string; nameBn: string; nameEn: string; children: { id: string; slug: string; nameBn: string }[] };

export function CartLink() {
  const count = useCart((s) => cartCount(s.items));
  const hydrated = useCart((s) => s.hydrated);

  return (
    <Link href="/cart" className="relative grid h-11 w-11 place-items-center rounded-full hover:bg-sand" aria-label="কার্ট">
      <Icon name="cart" className="h-7 w-7" />
      <span className="absolute right-0 top-0 grid h-5 min-w-5 place-items-center rounded-full bg-paddy px-1 text-[11px] font-semibold text-white">
        {bn(hydrated ? count : 0)}
      </span>
    </Link>
  );
}

export function MobileMenu({ categories }: { categories: NavCat[] }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="-ml-2 grid h-11 w-11 place-items-center rounded-full hover:bg-sand lg:hidden"
        aria-label="মেনু"
      >
        <Icon name="menu" />
      </button>
      {/* In <body>: the header's blur would otherwise clip a fixed drawer to the header */}
      {open && createPortal(
        <div className="fixed inset-0 z-50 lg:hidden">
          <button className="absolute inset-0 bg-ink/50" aria-label="বন্ধ করুন" onClick={() => setOpen(false)} />
          <aside
            className="absolute inset-y-0 left-0 flex w-[85%] max-w-sm flex-col overflow-y-auto bg-cream p-5"
            // close the drawer when any link inside it is followed
            onClick={(e) => {
              if ((e.target as HTMLElement).closest("a")) setOpen(false);
            }}
          >
            <div className="mb-6 flex items-center justify-between">
              <Logo />
              <button onClick={() => setOpen(false)} className="grid h-11 w-11 place-items-center" aria-label="বন্ধ করুন">
                <Icon name="close" />
              </button>
            </div>
            <p className="mb-2 font-latin text-[11px] uppercase tracking-[0.2em] text-ink-soft">Categories</p>
            <ul className="divide-y divide-sand-dark/60">
              {categories.map((c) => (
                <li key={c.slug}>
                  <Link href={`/collection/${c.slug}`} className="flex items-center justify-between py-3">
                    <span className="text-lg font-medium">{c.nameBn}</span>
                    <span className="font-latin text-xs uppercase tracking-wider text-ink-soft">{c.nameEn}</span>
                  </Link>
                  {c.children.length > 0 && (
                    <ul className="flex flex-wrap gap-2 pb-3">
                      {c.children.map((s) => (
                        <li key={s.id}>
                          <Link href={`/collection/${s.slug}`} className="block rounded-full border border-sand-dark bg-white px-4 py-2 text-sm">
                            {s.nameBn}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              ))}
            </ul>
            <div className="my-5">
              <Link href="/products" className="block py-2 text-base">সব পণ্য</Link>
              <Link href="/track-order" className="block py-2 text-base">অর্ডার ট্র্যাক করুন</Link>
              <Link href="/about-us" className="block py-2 text-base">আমাদের সম্পর্কে</Link>
              <Link href="/contact-us" className="block py-2 text-base">যোগাযোগ</Link>
            </div>
            <a href={`tel:${site.phone}`} className="mt-auto flex items-center gap-2 rounded-xl bg-paddy px-4 py-3 text-cream">
              <Icon name="phone" /> {site.phone}
            </a>
          </aside>
        </div>,
        document.body,
      )}
    </>
  );
}

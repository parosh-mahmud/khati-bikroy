"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { cartCount, useCart } from "@/store/cart";
import { site } from "@/lib/site";
import { bn } from "@/lib/format";
import { Icon, Logo } from "./Misc";

type NavCat = { slug: string; nameBn: string; nameEn: string; children: { id: string; slug: string; nameBn: string }[] };

export function HeaderActions() {
  const [searchOpen, setSearchOpen] = useState(false);
  const [q, setQ] = useState("");
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const count = useCart((s) => cartCount(s.items));
  const hydrated = useCart((s) => s.hydrated);

  useEffect(() => {
    if (searchOpen) inputRef.current?.focus();
  }, [searchOpen]);

  return (
    <div className="flex items-center gap-1">
      <button
        type="button"
        onClick={() => setSearchOpen((v) => !v)}
        className="grid h-10 w-10 place-items-center rounded-full hover:bg-sand"
        aria-label="খুঁজুন"
        aria-expanded={searchOpen}
      >
        <Icon name="search" />
      </button>
      <Link href="/cart" className="relative grid h-10 w-10 place-items-center rounded-full hover:bg-sand" aria-label="কার্ট">
        <Icon name="bag" />
        {hydrated && count > 0 && (
          <span className="absolute right-0.5 top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-clay px-1 text-[11px] font-semibold text-white">
            {bn(count)}
          </span>
        )}
      </Link>

      {searchOpen && (
        <form
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
            if (!q.trim()) return;
            setSearchOpen(false);
            router.push(`/products?q=${encodeURIComponent(q.trim())}`);
          }}
          className="absolute inset-x-0 top-full border-b border-sand-dark bg-cream px-4 py-3 shadow-sm"
        >
          <div className="mx-auto flex max-w-2xl items-center gap-2 rounded-full border border-sand-dark bg-white px-4">
            <Icon name="search" className="h-4 w-4 text-ink-soft" />
            <input
              ref={inputRef}
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="পণ্য খুঁজুন — মাছ, হাঁস, দুধ..."
              className="h-11 flex-1 bg-transparent text-sm outline-none"
            />
            <button type="submit" className="text-sm font-semibold text-paddy">
              খুঁজুন
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

export function MobileMenu({ categories }: { categories: NavCat[] }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="grid h-10 w-10 place-items-center rounded-full hover:bg-sand xl:hidden"
        aria-label="মেনু"
      >
        <Icon name="menu" />
      </button>
      {/* In <body>: the header's blur would otherwise clip a fixed drawer to the header */}
      {open && createPortal(
        <div className="fixed inset-0 z-50 xl:hidden">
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
              <button onClick={() => setOpen(false)} className="grid h-10 w-10 place-items-center" aria-label="বন্ধ করুন">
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
                          <Link href={`/collection/${s.slug}`} className="block rounded-full border border-sand-dark bg-white px-3 py-1.5 text-sm">
                            {s.nameBn}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              ))}
            </ul>
            <div className="mt-6 space-y-2 text-sm">
              <Link href="/products" className="block py-1">সব পণ্য</Link>
              <Link href="/track-order" className="block py-1">অর্ডার ট্র্যাক করুন</Link>
              <Link href="/about-us" className="block py-1">আমাদের সম্পর্কে</Link>
              <Link href="/contact-us" className="block py-1">যোগাযোগ</Link>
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

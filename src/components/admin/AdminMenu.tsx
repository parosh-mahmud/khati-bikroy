"use client";

import Link from "next/link";
import { useState } from "react";
import { Logo } from "@/components/shop/Misc";

/** The admin menu: a side column on computers, a fold-out under a fixed top bar on phones. */
export function AdminMenu({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <aside className="border-b border-gray-200 bg-white max-md:sticky max-md:top-0 max-md:z-30 md:w-60 md:shrink-0 md:border-b-0 md:border-r print:hidden">
      <div className="flex items-center justify-between gap-2 px-4 py-2.5 md:block md:p-6">
        <Logo />
        <p className="hidden pt-1 text-xs text-gray-500 md:block">Admin panel</p>
        <div className="flex gap-2 md:hidden">
          <Link href="/admin/orders/new" onClick={() => setOpen(false)} className="flex h-11 items-center rounded-lg bg-paddy px-3 text-sm font-semibold text-white">
            + Order
          </Link>
          <button
            type="button"
            aria-expanded={open}
            aria-controls="admin-menu"
            onClick={() => setOpen((o) => !o)}
            className="h-11 rounded-lg border border-gray-300 px-3 text-sm font-semibold"
          >
            {open ? "Close" : "Menu"}
          </button>
        </div>
      </div>
      <nav
        id="admin-menu"
        aria-label="Admin"
        className={`${open ? "grid" : "hidden"} max-h-[calc(100dvh-4.5rem)] grid-cols-2 gap-1 overflow-y-auto border-t border-gray-100 p-3 max-md:[&_a]:py-3 max-md:[&_button]:py-3 md:flex md:max-h-none md:flex-col md:border-0 md:pt-0`}
        // fold it away once a page is picked
        onClick={(e) => {
          if ((e.target as HTMLElement).closest("a")) setOpen(false);
        }}
      >
        {children}
      </nav>
    </aside>
  );
}

"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export type CartItem = {
  variantId: string;
  productId: string;
  slug: string;
  nameBn: string;
  nameEn: string;
  label: string;
  price: number;
  comparePrice?: number | null;
  image?: string | null;
  art: string;
  artColor: string;
  qty: number;
  maxQty: number;
};

type CartState = {
  items: CartItem[];
  hydrated: boolean;
  lastAdded: { item: CartItem; at: number } | null;
  add: (item: Omit<CartItem, "qty">, qty?: number) => void;
  setQty: (variantId: string, qty: number) => void;
  remove: (variantId: string) => void;
  clear: () => void;
  dismissToast: () => void;
};

export const useCart = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      hydrated: false,
      lastAdded: null,
      add: (item, qty = 1) => {
        const items = [...get().items];
        const i = items.findIndex((x) => x.variantId === item.variantId);
        let added: CartItem;
        if (i >= 0) {
          added = { ...items[i], ...item, qty: Math.min(items[i].qty + qty, item.maxQty) };
          items[i] = added;
        } else {
          added = { ...item, qty: Math.min(qty, item.maxQty) };
          items.push(added);
        }
        set({ items, lastAdded: { item: added, at: Date.now() } });
      },
      setQty: (variantId, qty) =>
        set({
          items: get().items.map((x) =>
            x.variantId === variantId ? { ...x, qty: Math.max(1, Math.min(qty, x.maxQty)) } : x,
          ),
        }),
      remove: (variantId) => set({ items: get().items.filter((x) => x.variantId !== variantId) }),
      clear: () => set({ items: [] }),
      dismissToast: () => set({ lastAdded: null }),
    }),
    {
      name: "kb-cart",
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({ items: s.items }),
      // rehydrated manually after mount (CartHydrator) to avoid SSR mismatch
      skipHydration: true,
      onRehydrateStorage: () => () => useCart.setState({ hydrated: true }),
    },
  ),
);

export const cartCount = (items: CartItem[]) => items.reduce((n, i) => n + i.qty, 0);
export const cartSubtotal = (items: CartItem[]) => items.reduce((n, i) => n + i.qty * i.price, 0);

"use client";

import { useCart, type CartItem } from "@/store/cart";

type Props = {
  item: Omit<CartItem, "qty">;
  qty?: number;
  soldOut?: boolean;
  variant?: "solid" | "outline";
  className?: string;
};

export function AddToCartButton({ item, qty = 1, soldOut, variant = "solid", className = "" }: Props) {
  const add = useCart((s) => s.add);

  const base =
    "flex h-11 w-full items-center justify-center rounded-xl text-sm font-semibold tracking-wide transition disabled:cursor-not-allowed disabled:opacity-50";
  const tone =
    variant === "solid"
      ? "bg-turmeric text-ink hover:bg-turmeric-dark"
      : "border-2 border-ink text-ink hover:bg-ink hover:text-cream";

  return (
    <button
      type="button"
      disabled={soldOut}
      onClick={() => add(item, qty)}
      className={`${base} ${tone} ${className}`}
    >
      {soldOut ? "স্টক শেষ" : "কার্টে যোগ করুন"}
    </button>
  );
}

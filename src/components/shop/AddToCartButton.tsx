"use client";

import { useCart, type CartItem } from "@/store/cart";
import { Icon } from "./Misc";

type Props = {
  item: Omit<CartItem, "qty">;
  qty?: number;
  soldOut?: boolean;
  variant?: "solid" | "outline" | "light";
  icon?: boolean;
  className?: string;
};

export function AddToCartButton({ item, qty = 1, soldOut, variant = "solid", icon, className = "" }: Props) {
  const add = useCart((s) => s.add);

  const base =
    "flex h-11 w-full items-center justify-center gap-2 rounded-xl text-sm font-semibold tracking-wide transition disabled:cursor-not-allowed disabled:opacity-50";
  const tone = {
    solid: "bg-turmeric text-ink hover:bg-turmeric-dark",
    outline: "border-2 border-ink text-ink hover:bg-ink hover:text-cream",
    light: "border border-price/50 text-price hover:bg-price hover:text-white",
  }[variant];

  return (
    <button
      type="button"
      disabled={soldOut}
      onClick={() => add(item, qty)}
      className={`${base} ${tone} ${className}`}
    >
      {icon && !soldOut && <Icon name="cart" className="h-5 w-5 shrink-0" />}
      {soldOut ? "স্টক শেষ" : "কার্টে যোগ করুন"}
    </button>
  );
}

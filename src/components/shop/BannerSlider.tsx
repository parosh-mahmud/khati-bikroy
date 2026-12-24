"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { bannerSlot, type BannerSlot } from "@/lib/banners";
import { bn } from "@/lib/format";
import { BannerTitle } from "./BannerTitle";

export type BannerSlide = { id: string; imageUrl: string; title: string; showTitle: boolean; href: string | null };

/** Banner pictures side by side: swipe or use the dots; slides by itself when there are two or more. */
export function BannerSlider({
  slot,
  banners,
  sizes,
  intervalMs = 5000,
  className = "",
}: {
  slot: BannerSlot;
  banners: BannerSlide[];
  sizes: string;
  intervalMs?: number;
  className?: string;
}) {
  const track = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const count = banners.length;

  const show = (i: number, behavior: ScrollBehavior = "smooth") => {
    const el = track.current;
    el?.scrollTo({ left: i * el.clientWidth, behavior });
  };

  useEffect(() => {
    if (paused || count < 2 || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => {
      const el = track.current;
      if (!el || document.hidden) return;
      el.scrollTo({ left: ((Math.round(el.scrollLeft / el.clientWidth) + 1) % count) * el.clientWidth, behavior: "smooth" });
    }, intervalMs);
    return () => clearInterval(t);
  }, [paused, count, intervalMs, active]);

  return (
    <div
      role="group"
      aria-label={slot === "MAIN" ? "অফার ও পণ্যের ব্যানার" : "আরও অফার"}
      className={`relative overflow-hidden rounded-2xl bg-sand md:rounded-3xl ${bannerSlot[slot].aspect} ${className}`}
      onPointerEnter={(e) => e.pointerType === "mouse" && setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div
        ref={track}
        className="absolute inset-0 flex snap-x snap-mandatory overflow-x-auto overflow-y-hidden [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        onScroll={(e) => setActive(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
      >
        {banners.map((b, i) => {
          const picture = (
            <>
              <Image
                src={b.imageUrl}
                alt={b.title}
                fill
                sizes={sizes}
                quality={90}
                loading={i === 0 ? "eager" : "lazy"}
                fetchPriority={i === 0 && slot === "MAIN" ? "high" : "auto"}
                className="object-cover"
              />
              {b.showTitle && <BannerTitle title={b.title} />}
            </>
          );
          const cls = "relative h-full w-full shrink-0 snap-start snap-always";
          return b.href ? (
            <Link key={b.id} href={b.href} className={`${cls} focus-visible:outline-4 focus-visible:-outline-offset-4 focus-visible:outline-turmeric`}>
              {picture}
            </Link>
          ) : (
            <div key={b.id} className={cls}>{picture}</div>
          );
        })}
      </div>
      {count > 1 && (
        <div className="absolute bottom-1 left-2 flex md:bottom-3 md:left-5">
          {banners.map((b, i) => (
            <button key={b.id} type="button" onClick={() => show(i)} aria-label={`ব্যানার ${bn(i + 1)}`} aria-current={i === active} className="p-1.5">
              <span className={`block h-2 w-2 rounded-full ring-1 ring-black/10 md:h-2.5 md:w-2.5 ${i === active ? "bg-turmeric" : "bg-white/75"}`} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ProductArt } from "@/components/art/ProductArt";
import { VillageScene } from "@/components/art/VillageScene";

const STORY_MS = 4500;

export type HeroProduct = {
  slug: string;
  nameBn: string;
  summaryBn: string | null;
  art: string;
  artColor: string;
  image: string | null;
};

type Story = { tag: string; title: string; text: string; art: string; color: string; image: string | null; href: string; hot: boolean };

const backgrounds = [
  "from-[#123a3f] to-[#3f8a86]",
  "from-[#26421c] to-[#7c9a2e]",
  "from-[#1b3a22] to-[#4d7f3a]",
];

const deliveryStory: Story = {
  tag: "সারাদেশে",
  title: "আপনার দরজায়",
  text: "যত্ন করে প্যাক করে পৌঁছে দিই — ক্যাশ অন ডেলিভারি।",
  art: "sack",
  color: "#2D6A3E",
  image: null,
  href: "/products",
  hot: false,
};

/** One card per hot product (best sellers, in admin order) plus a delivery card. */
export function HeroStories({ products }: { products: HeroProduct[] }) {
  const stories: Story[] = [
    ...products.map((p) => ({
      tag: "এখন হট",
      title: p.nameBn,
      text: p.summaryBn ?? "",
      art: p.art,
      color: p.artColor,
      image: p.image,
      href: `/product/${p.slug}`,
      hot: true,
    })),
    deliveryStory,
  ];
  const count = stories.length;
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const t = setTimeout(() => setActive((i) => (i + 1) % count), STORY_MS);
    return () => clearTimeout(t);
  }, [active, paused, count]);

  return (
    <div
      className="flex flex-col gap-3 md:flex-row"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {stories.map((s, i) => {
        const isActive = i === active;
        return (
          <button
            key={s.href}
            type="button"
            onClick={() => setActive(i)}
            aria-label={`${s.tag} · ${s.title}`}
            aria-current={isActive}
            className={`relative min-w-0 overflow-hidden rounded-3xl bg-gradient-to-br text-left text-cream transition-[flex-grow] duration-500 ${s.hot ? backgrounds[i % backgrounds.length] : "from-[#143820] to-[#3f7a4a]"} ${
              isActive ? "h-[420px] md:h-[460px] md:flex-[2]" : "hidden h-[460px] md:block md:flex-1"
            }`}
          >
            {s.image ? (
              <Image src={s.image} alt="" fill priority={i === 0} sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
            ) : (
              <>
                <VillageScene className="absolute inset-x-0 bottom-0 h-1/2 w-full opacity-30" tone="pale" />
                <div className={`absolute inset-0 flex items-center justify-center ${isActive ? "pb-24" : "pb-28"}`}>
                  <ProductArt art={s.art} color={s.color} backdrop={false} className={isActive ? "h-64 w-64 md:h-80 md:w-80" : "h-48 w-48"} />
                </div>
              </>
            )}

            {isActive && (
              <div className="absolute inset-x-5 top-5 flex gap-1.5">
                {stories.map((_, j) => (
                  <span key={j} className="h-1 flex-1 overflow-hidden rounded-full bg-cream/30">
                    <span
                      key={`${active}-${j}`}
                      className="block h-full origin-left bg-cream"
                      style={
                        j < active
                          ? { transform: "scaleX(1)" }
                          : j === active
                            ? {
                                animation: `story-progress ${STORY_MS}ms linear forwards`,
                                animationPlayState: paused ? "paused" : "running",
                              }
                            : { transform: "scaleX(0)" }
                      }
                    />
                  </span>
                ))}
              </div>
            )}

            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 to-transparent p-5 pt-16">
              {s.hot ? (
                <span className="mb-3 inline-block rounded-full bg-turmeric px-3 py-1 text-xs font-bold text-ink">🔥 {s.tag}</span>
              ) : (
                <p className="text-xs opacity-80">{s.tag}</p>
              )}
              <p className={`font-display ${isActive ? "text-4xl" : "text-2xl"}`}>{s.title}</p>
              {isActive && (
                <div className="mt-1 flex items-end justify-between gap-3">
                  <p className="max-w-xs text-sm opacity-90">{s.text}</p>
                  <Link
                    href={s.href}
                    onClick={(e) => e.stopPropagation()}
                    className="shrink-0 rounded-full bg-cream px-4 py-2 text-xs font-semibold text-ink"
                  >
                    দেখুন →
                  </Link>
                </div>
              )}
            </div>
          </button>
        );
      })}
    </div>
  );
}

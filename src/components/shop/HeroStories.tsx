"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ProductArt } from "@/components/art/ProductArt";
import { VillageScene } from "@/components/art/VillageScene";

const STORY_MS = 4500;

const stories = [
  {
    time: "ভোর ৪টা",
    title: "রস নামানো",
    text: "শীতের ভোরে গাছি খেজুর গাছ থেকে রসের হাঁড়ি নামান।",
    art: "pot",
    color: "#A0522D",
    bg: "from-[#3b2a1a] to-[#7a4a22]",
    href: "/collection/jaggery",
  },
  {
    time: "সকাল ৭টা",
    title: "ঝোলা গুড়",
    text: "মাটির চুলায় জ্বাল দিয়ে তৈরি হয় ঘন সোনালি ঝোলা গুড়।",
    art: "jar",
    color: "#7A3410",
    bg: "from-[#5a2a10] to-[#c06a26]",
    href: "/product/khejur-jhola-gur",
  },
  {
    time: "দুপুর ১২টা",
    title: "পাটালি",
    text: "আরও জ্বাল দিয়ে ছাঁচে ঢেলে বানানো হয় নরম পাটালি।",
    art: "block",
    color: "#9A4A1C",
    bg: "from-[#46301b] to-[#a86a32]",
    href: "/product/khejur-patali-gur",
  },
  {
    time: "পরদিন",
    title: "আপনার দরজায়",
    text: "যত্ন করে প্যাক করে পৌঁছে দিই সারাদেশে — ক্যাশ অন ডেলিভারি।",
    art: "sack",
    color: "#1F5130",
    bg: "from-[#143820] to-[#3f7a4a]",
    href: "/products",
  },
];

export function HeroStories() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const t = setTimeout(() => setActive((i) => (i + 1) % stories.length), STORY_MS);
    return () => clearTimeout(t);
  }, [active, paused]);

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
            key={s.title}
            type="button"
            onClick={() => setActive(i)}
            aria-label={`${s.time} · ${s.title}`}
            aria-current={isActive}
            className={`relative min-w-0 overflow-hidden rounded-3xl bg-gradient-to-br text-left text-cream transition-[flex-grow] duration-500 ${s.bg} ${
              isActive ? "h-[420px] md:h-[460px] md:flex-[2.6]" : "hidden h-[460px] md:block md:flex-1"
            }`}
          >
            <VillageScene className="absolute inset-x-0 bottom-0 h-1/2 w-full opacity-30" tone="pale" />
            <div className={`absolute inset-0 flex items-center justify-center ${isActive ? "pb-24" : "pb-28"}`}>
              <ProductArt art={s.art} color={s.color} backdrop={false} className={isActive ? "h-64 w-64 md:h-72 md:w-72" : "h-40 w-40"} />
            </div>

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
              <p className="text-xs opacity-80">{s.time}</p>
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

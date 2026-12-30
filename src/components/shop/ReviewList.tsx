"use client";

import Image from "next/image";
import { useState } from "react";
import { bn } from "@/lib/format";
import { PhotoViewer } from "./PhotoViewer";
import { Stars } from "./Stars";

type Review = { id: string; name: string; rating: number; body: string; images: string[]; date: string };

const FIRST = 5;

export function ReviewList({ reviews }: { reviews: Review[] }) {
  const [all, setAll] = useState(false);
  const [viewing, setViewing] = useState<{ review: Review; index: number } | null>(null);

  return (
    <>
      <ul className="divide-y divide-sand">
        {(all ? reviews : reviews.slice(0, FIRST)).map((r) => (
          <li key={r.id} className="py-4 first:pt-0">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <p className="font-semibold">{r.name}</p>
              <Stars rating={r.rating} className="text-base" />
              <p className="text-xs text-ink-soft">{r.date}</p>
            </div>
            <p className="mt-1.5 whitespace-pre-line text-sm text-ink-soft [overflow-wrap:anywhere]">{r.body}</p>
            {r.images.length > 0 && (
              <div className="mt-2.5 flex flex-wrap gap-2">
                {r.images.map((url, i) => (
                  <button key={url} type="button" onClick={() => setViewing({ review: r, index: i })} aria-label={`${r.name}-এর ছবি ${bn(i + 1)}`} className="relative h-20 w-20 cursor-zoom-in overflow-hidden rounded-md ring-1 ring-sand-dark">
                    <Image src={url} alt="" fill sizes="80px" className="object-cover" />
                  </button>
                ))}
              </div>
            )}
          </li>
        ))}
      </ul>
      {!all && reviews.length > FIRST && (
        <button type="button" onClick={() => setAll(true)} className="mt-2 h-11 rounded-md border border-sand-dark px-5 text-sm font-semibold hover:border-paddy">
          সব রিভিউ দেখুন ({bn(reviews.length)})
        </button>
      )}
      {viewing && (
        <PhotoViewer
          photos={viewing.review.images.map((url) => ({ url, alt: `${viewing.review.name}-এর দেওয়া ছবি` }))}
          index={viewing.index}
          onIndex={(index) => setViewing({ ...viewing, index })}
          onClose={() => setViewing(null)}
        />
      )}
    </>
  );
}

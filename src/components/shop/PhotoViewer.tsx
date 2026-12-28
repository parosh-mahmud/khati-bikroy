"use client";

import { useEffect, useRef, useState } from "react";
import { bn } from "@/lib/format";
import { Icon } from "./Misc";

type Photo = { url: string; alt: string };

const btn = "grid h-12 w-12 place-items-center rounded-full bg-black/50 text-white hover:bg-black/80 focus-visible:outline-2 focus-visible:outline-white";

/** Full-screen view of one product photo. Click the photo to zoom; swipe or use the arrows for the next one. */
export function PhotoViewer({ photos, index, onIndex, onClose }: { photos: Photo[]; index: number; onIndex: (i: number) => void; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const touchX = useRef<number | null>(null);
  const [zoomWidth, setZoomWidth] = useState<number | null>(null); // null = whole photo
  const zoomed = zoomWidth !== null;
  const photo = photos[index];
  const many = photos.length > 1;

  useEffect(() => {
    const el = dialog.current;
    // no close() on cleanup: it would fire onClose; removing the element closes it anyway
    if (el && !el.open) el.showModal();
  }, []);

  const go = (step: number) => {
    setZoomWidth(null);
    onIndex((index + step + photos.length) % photos.length);
  };

  function toggleZoom(e: React.MouseEvent<HTMLImageElement>) {
    const box = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - box.left) / box.width;
    const y = (e.clientY - box.top) / box.height;
    setZoomWidth(zoomed ? null : box.width * 2.5);
    if (!zoomed) {
      // keep the clicked spot in the middle of the screen
      requestAnimationFrame(() => {
        const s = stage.current;
        s?.scrollTo(x * s.scrollWidth - s.clientWidth / 2, y * s.scrollHeight - s.clientHeight / 2);
      });
    }
  }

  return (
    <dialog
      ref={dialog}
      aria-label={photo.alt}
      className="photo-viewer m-0 h-dvh max-h-none w-screen max-w-none bg-transparent p-0 text-white"
      onClose={onClose}
      onKeyDown={(e) => {
        if (!many || zoomed) return; // zoomed: arrows move around the photo
        if (e.key === "ArrowRight") go(1);
        if (e.key === "ArrowLeft") go(-1);
      }}
    >
      <div
        ref={stage}
        className={`h-full w-full overscroll-contain ${zoomed ? "overflow-auto" : "grid place-items-center overflow-hidden px-3 py-16 md:px-20 md:py-14"}`}
        onClick={(e) => {
          if (e.target === e.currentTarget) dialog.current?.close();
        }}
        onTouchStart={(e) => {
          touchX.current = e.touches.length === 1 ? e.touches[0].clientX : null;
        }}
        onTouchEnd={(e) => {
          if (touchX.current === null || zoomed || !many) return;
          const moved = e.changedTouches[0].clientX - touchX.current;
          touchX.current = null;
          if (Math.abs(moved) > 50) go(moved < 0 ? 1 : -1);
        }}
      >
        {/* the original upload, not a resized copy */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          key={photo.url}
          src={photo.url}
          alt={photo.alt}
          onClick={toggleZoom}
          style={{ width: zoomWidth ?? undefined }}
          className={zoomed ? "mx-auto max-w-none cursor-zoom-out" : "max-h-full min-h-0 min-w-0 max-w-full cursor-zoom-in rounded-lg object-contain"}
        />
      </div>
      <button type="button" autoFocus onClick={() => dialog.current?.close()} aria-label="বন্ধ করুন" className={`${btn} fixed right-3 top-3`}>
        <Icon name="close" className="h-6 w-6" />
      </button>
      {many && (
        <>
          <button type="button" onClick={() => go(-1)} aria-label="আগের ছবি" className={`${btn} fixed left-3 top-1/2 -translate-y-1/2`}>
            <Icon name="chevron" className="h-6 w-6 rotate-90" />
          </button>
          <button type="button" onClick={() => go(1)} aria-label="পরের ছবি" className={`${btn} fixed right-3 top-1/2 -translate-y-1/2`}>
            <Icon name="chevron" className="h-6 w-6 -rotate-90" />
          </button>
          <p aria-live="polite" className="fixed bottom-4 left-1/2 -translate-x-1/2 rounded-full bg-black/50 px-3 py-1 text-sm">
            {bn(index + 1)} / {bn(photos.length)}
          </p>
        </>
      )}
    </dialog>
  );
}

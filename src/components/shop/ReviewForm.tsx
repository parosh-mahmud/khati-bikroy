"use client";

import { useEffect, useRef, useState } from "react";
import { MAX_REVIEW_PHOTO_BYTES, MAX_REVIEW_PHOTOS } from "@/lib/reviews";
import { shrinkPhoto } from "@/lib/shrink-photo";
import { Icon } from "./Misc";

const field = "w-full rounded-md border border-sand-dark bg-white px-3.5 py-2.5 text-base outline-none focus:border-paddy focus:ring-2 focus:ring-paddy/20 md:text-sm";
const ratings = [
  [5, "খুব ভালো"],
  [4, "ভালো"],
  [3, "মোটামুটি"],
  [2, "ভালো না"],
  [1, "খারাপ"],
] as const;

type Photo = { file: File; preview: string };

export function ReviewForm({ productId }: { productId: string }) {
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [dragging, setDragging] = useState(false);
  const [preparing, setPreparing] = useState(false);
  const [state, setState] = useState<"idle" | "sending" | "done">("idle");
  const [error, setError] = useState("");
  const previews = useRef<string[]>([]);

  // free the preview pictures when leaving the page
  useEffect(() => () => previews.current.forEach((p) => URL.revokeObjectURL(p)), []);

  async function addPhotos(list: FileList) {
    const picked = [...list].filter((f) => f.type.startsWith("image/"));
    const room = MAX_REVIEW_PHOTOS - photos.length;
    setError(picked.length > room ? "সর্বোচ্চ ৩টি ছবি দেওয়া যাবে" : "");
    setPreparing(true);
    const ready: Photo[] = [];
    for (const original of picked.slice(0, room)) {
      const file = await shrinkPhoto(original, 1200, 0.8, true);
      // still not a JPEG: this browser can't open it
      if (file.type !== "image/jpeg" || file.size > MAX_REVIEW_PHOTO_BYTES) {
        setError("এই ছবিটি নেওয়া যাচ্ছে না, অন্য ছবি দিন");
        continue;
      }
      const preview = URL.createObjectURL(file);
      previews.current.push(preview);
      ready.push({ file, preview });
    }
    setPhotos((now) => [...now, ...ready].slice(0, MAX_REVIEW_PHOTOS));
    setPreparing(false);
  }

  if (state === "done") {
    return (
      <div role="status" className="rounded-md bg-paddy-light p-6 text-center">
        <Icon name="check" className="mx-auto h-10 w-10 text-paddy" />
        <p className="mt-2 text-lg font-bold">ধন্যবাদ! আপনার রিভিউ পেয়েছি।</p>
        <p className="mt-1 text-sm text-ink-soft">যাচাই করার পর রিভিউটি এখানে দেখানো হবে।</p>
      </div>
    );
  }

  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        data.set("productId", productId);
        photos.forEach((p) => data.append("photos", p.file, "photo.jpg"));
        setError("");
        setState("sending");
        const res = await fetch("/api/reviews", { method: "POST", body: data }).catch(() => null);
        if (res?.ok) return setState("done");
        const answer = (await res?.json().catch(() => null)) as { error?: string } | null;
        setError(answer?.error ?? "রিভিউ পাঠানো যায়নি, আবার চেষ্টা করুন।");
        setState("idle");
      }}
    >
      <p className="text-sm text-ink-soft">আপনার মোবাইল নম্বর প্রকাশ করা হবে না। * চিহ্নিত ঘরগুলো পূরণ করুন।</p>

      <label className="mt-4 block text-sm">
        <span className="mb-1.5 block">পণ্যটি সম্পর্কে আপনার মতামত লিখুন *</span>
        <textarea name="body" required minLength={5} maxLength={2000} rows={5} placeholder="আপনার রিভিউ লিখুন..." className={field} />
      </label>

      <p className="mb-1.5 mt-4 text-sm">ছবি দিন (ঐচ্ছিক)</p>
      {photos.length > 0 && (
        <div className="mb-3 flex flex-wrap gap-3">
          {photos.map((p, i) => (
            <div key={p.preview} className="relative h-24 w-24">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.preview} alt="আপনার দেওয়া ছবি" className="h-full w-full rounded-md object-cover ring-1 ring-sand-dark" />
              <button
                type="button"
                onClick={() => setPhotos(photos.filter((_, x) => x !== i))}
                aria-label="ছবি সরান"
                className="absolute -right-2 -top-2 grid h-8 w-8 place-items-center rounded-full bg-ink text-white"
              >
                <Icon name="close" className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}
      {photos.length < MAX_REVIEW_PHOTOS && (
        <label
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            if (!preparing) void addPhotos(e.dataTransfer.files);
          }}
          className={`flex cursor-pointer flex-col items-center gap-2 rounded-md border border-dashed px-4 py-6 text-center text-sm focus-within:border-paddy ${dragging ? "border-paddy bg-paddy-light" : "border-ink-soft/40 bg-cream/60 hover:border-paddy"}`}
        >
          <Icon name="upload" className="h-8 w-8 text-paddy" />
          <span className="font-semibold">{preparing ? "ছবি তৈরি হচ্ছে..." : "এখানে ছবি টেনে আনুন"}</span>
          <span className="text-ink-soft">অথবা ক্লিক করে ছবি বাছুন (সর্বোচ্চ ৩টি)</span>
          <input
            type="file"
            accept="image/*"
            multiple
            disabled={preparing}
            className="sr-only"
            onChange={(e) => {
              if (e.target.files?.length) void addPhotos(e.target.files);
              e.target.value = "";
            }}
          />
        </label>
      )}

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <label className="block text-sm">
          <span className="mb-1.5 block">আপনার নাম *</span>
          <input name="name" required minLength={2} maxLength={60} autoComplete="name" className={field} />
        </label>
        <label className="block text-sm">
          <span className="mb-1.5 block">মোবাইল নম্বর *</span>
          <input name="phone" type="tel" required maxLength={20} autoComplete="tel" placeholder="01XXXXXXXXX" className={field} />
        </label>
        <label className="block text-sm">
          <span className="mb-1.5 block">আপনার রেটিং *</span>
          <select name="rating" required defaultValue="" className={field}>
            <option value="" disabled>একটি বাছুন</option>
            {ratings.map(([n, text]) => <option key={n} value={n}>{"★".repeat(n)} {text}</option>)}
          </select>
        </label>
        <div className="flex items-end">
          <button disabled={state === "sending" || preparing} className="h-[46px] w-full rounded-md bg-ink px-6 text-sm font-semibold text-white hover:bg-paddy-dark disabled:opacity-60 sm:ml-auto sm:w-auto">
            {state === "sending" ? "পাঠানো হচ্ছে..." : "রিভিউ জমা দিন"}
          </button>
        </div>
      </div>
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
      {error && <p role="alert" className="mt-3 rounded-md bg-clay/10 px-3 py-2 text-sm font-semibold text-clay-dark">{error}</p>}
    </form>
  );
}

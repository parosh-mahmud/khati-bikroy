import Link from "next/link";
import { ProductArt } from "@/components/art/ProductArt";

export default function NotFound() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center px-4 py-20 text-center">
      <ProductArt art="pot" color="#A0522D" className="h-48 w-48" />
      <h1 className="mt-6 font-display text-5xl text-paddy">পাতাটি পাওয়া যায়নি</h1>
      <p className="mt-2 text-ink-soft">The page you are looking for does not exist.</p>
      <Link href="/" className="mt-8 rounded-full bg-paddy px-6 py-3 font-semibold text-cream">
        হোমে ফিরে যান
      </Link>
    </main>
  );
}

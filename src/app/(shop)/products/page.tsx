import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Container } from "@/components/shop/Misc";
import { ProductGrid } from "@/components/shop/ProductCard";
import { getAllProducts, getCategories, searchProducts } from "@/lib/data";
import { bn } from "@/lib/format";

export const metadata: Metadata = { title: "সব পণ্য" };

async function Results({ searchParams }: { searchParams: PageProps<"/products">["searchParams"] }) {
  const { q } = await searchParams;
  const query = typeof q === "string" ? q.trim() : "";
  const products = query ? await searchProducts(query) : await getAllProducts();

  return (
    <>
      <p className="mb-6 text-sm text-ink-soft">
        {query ? (
          <>
            “<b className="text-ink">{query}</b>” — {bn(products.length)}টি পণ্য পাওয়া গেছে ·{" "}
            <Link href="/products" className="underline">সব দেখুন</Link>
          </>
        ) : (
          <>{bn(products.length)}টি পণ্য</>
        )}
      </p>
      {products.length > 0 ? (
        <ProductGrid products={products} />
      ) : (
        <p className="rounded-3xl bg-sand px-6 py-16 text-center">কোনো পণ্য পাওয়া যায়নি। অন্য শব্দ দিয়ে খুঁজে দেখুন।</p>
      )}
    </>
  );
}

export default async function ProductsPage(props: PageProps<"/products">) {
  const categories = await getCategories();
  return (
    <Container className="py-10">
      <p className="font-latin text-[11px] uppercase tracking-[0.3em] text-ink-soft">Shop</p>
      <h1 className="mt-1 text-4xl font-bold md:text-5xl">
        সব <span className="marker font-display font-normal">পণ্য</span>
      </h1>
      <nav className="scrollbar-none -mx-4 mt-6 flex gap-2 overflow-x-auto px-4 pb-2" aria-label="ক্যাটাগরি">
        {categories.map((c) => (
          <Link key={c.id} href={`/collection/${c.slug}`} className="shrink-0 rounded-full border border-sand-dark bg-white px-4 py-2 text-sm hover:border-paddy hover:text-paddy">
            {c.nameBn}
          </Link>
        ))}
      </nav>
      <div className="mt-8">
        <Suspense fallback={<div className="h-96 animate-pulse rounded-3xl bg-sand" />}>
          <Results searchParams={props.searchParams} />
        </Suspense>
      </div>
    </Container>
  );
}

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ProductArt } from "@/components/art/ProductArt";
import { VillageScene } from "@/components/art/VillageScene";
import { Container } from "@/components/shop/Misc";
import { ProductGrid } from "@/components/shop/ProductCard";
import { getCategoryBySlug, getCategorySlugs, getProductsByCategory } from "@/lib/data";
import { bn } from "@/lib/format";

export async function generateStaticParams() {
  const slugs = await getCategorySlugs();
  // Cache Components needs at least one param. An empty DB (fresh deploy)
  // prerenders a placeholder that 404s; real slugs render on demand.
  return slugs.length ? slugs.map((slug) => ({ slug })) : [{ slug: "_" }];
}

export async function generateMetadata(props: PageProps<"/collection/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const c = await getCategoryBySlug(slug);
  return c ? { title: `${c.nameBn} - ${c.nameEn}`, description: c.taglineBn ?? undefined } : {};
}

export default function CollectionPage(props: PageProps<"/collection/[slug]">) {
  return (
    <Suspense
      fallback={
        <Container className="py-12">
          <div className="h-40 animate-pulse rounded-3xl bg-sand" />
        </Container>
      }
    >
      <CollectionContent params={props.params} />
    </Suspense>
  );
}

async function CollectionContent({ params }: { params: PageProps<"/collection/[slug]">["params"] }) {
  const { slug } = await params;
  const category = await getCategoryBySlug(slug);
  if (!category) notFound();
  const products = await getProductsByCategory(slug);

  return (
    <>
      <section className="relative overflow-hidden bg-sand">
        <VillageScene className="absolute inset-x-0 bottom-0 h-full w-full opacity-40" tone="pale" />
        <Container className="relative flex items-center justify-between gap-6 py-12 md:py-16">
          <div>
            <p className="font-latin text-[11px] uppercase tracking-[0.3em] text-ink-soft">Collection · {category.nameEn}</p>
            <h1 className="mt-2 text-5xl font-bold md:text-6xl">
              <span className="marker font-display font-normal">{category.nameBn}</span>
            </h1>
            {category.taglineBn && <p className="mt-4 max-w-lg text-lg text-ink-soft">{category.taglineBn}</p>}
            <p className="mt-2 text-sm text-ink-soft">{bn(products.length)}টি পণ্য</p>
          </div>
          <ProductArt art={category.art} color="#9A4A1C" backdrop={false} className="hidden h-48 w-48 shrink-0 md:block" />
        </Container>
      </section>
      <Container className="py-10">
        {products.length > 0 ? (
          <ProductGrid products={products} />
        ) : (
          <p className="rounded-3xl bg-sand px-6 py-16 text-center">এই ক্যাটাগরিতে শিগগিরই পণ্য আসছে।</p>
        )}
      </Container>
    </>
  );
}

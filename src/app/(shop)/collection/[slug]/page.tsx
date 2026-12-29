import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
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
  // the whole family, so you can switch between subcategories from any of them
  const top = category.parent ?? category;
  const chips = top.children.length > 0 ? [{ id: top.id, slug: top.slug, nameBn: `সব ${top.nameBn}` }, ...top.children] : [];

  return (
    <>
      <section className="relative overflow-hidden bg-sand">
        <VillageScene className="absolute inset-x-0 bottom-0 h-full w-full opacity-40" tone="pale" />
        <Container className="relative flex items-center justify-between gap-4 py-8 md:gap-6 md:py-16">
          <div>
            <p className="font-latin text-[11px] uppercase tracking-[0.3em] text-ink-soft">Collection · {category.parent && `${category.parent.nameEn} · `}{category.nameEn}</p>
            <h1 className="mt-2 text-4xl font-bold md:text-6xl">
              <span className="marker font-display font-normal">{category.nameBn}</span>
            </h1>
            {category.taglineBn && <p className="mt-3 max-w-lg text-ink-soft md:mt-4 md:text-lg">{category.taglineBn}</p>}
            <p className="mt-2 text-sm text-ink-soft">{bn(products.length)}টি পণ্য</p>
          </div>
          {category.imageUrl ? (
            <span className="relative h-28 w-28 shrink-0 overflow-hidden rounded-full ring-4 ring-white md:h-48 md:w-48">
              <Image src={category.imageUrl} alt={category.nameBn} fill loading="eager" sizes="(min-width: 768px) 192px, 112px" className="object-cover" />
            </span>
          ) : (
            <ProductArt art={category.art} backdrop={false} className="hidden h-48 w-48 shrink-0 md:block" />
          )}
        </Container>
      </section>
      <Container className="py-6 md:py-10">
        {chips.length > 0 && (
          <nav className="scrollbar-none -mx-4 mb-5 flex md:mb-8 gap-2 overflow-x-auto px-4 pb-2" aria-label="সাবক্যাটাগরি">
            {chips.map((c) => (
              <Link
                key={c.id}
                href={`/collection/${c.slug}`}
                aria-current={c.slug === slug ? "page" : undefined}
                className={`shrink-0 rounded-full border px-4 py-2 text-sm ${c.slug === slug ? "border-paddy bg-paddy text-cream" : "border-sand-dark bg-white hover:border-paddy hover:text-paddy"}`}
              >
                {c.nameBn}
              </Link>
            ))}
          </nav>
        )}
        {products.length > 0 ? (
          <ProductGrid products={products} />
        ) : (
          <p className="rounded-3xl bg-sand px-6 py-16 text-center">এই ক্যাটাগরিতে শিগগিরই পণ্য আসছে।</p>
        )}
      </Container>
    </>
  );
}

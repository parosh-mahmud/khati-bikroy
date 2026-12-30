import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { FloatingCart } from "@/components/shop/CartUI";
import { Container } from "@/components/shop/Misc";
import { SmallProductCard } from "@/components/shop/ProductCard";
import { ProductDetail } from "@/components/shop/ProductDetail";
import { Reviews } from "@/components/shop/Reviews";
import { getDescriptionHtml, getPlainText, getProductBySlug, getProductSlugs, getRelatedProducts, getReviews } from "@/lib/data";
import { bn, bothNames } from "@/lib/format";
import { site } from "@/lib/site";

export async function generateStaticParams() {
  const slugs = await getProductSlugs();
  // Cache Components needs at least one param. An empty DB (fresh deploy)
  // prerenders a placeholder that 404s; real slugs render on demand.
  return slugs.length ? slugs.map((slug) => ({ slug })) : [{ slug: "_" }];
}

export async function generateMetadata(props: PageProps<"/product/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const p = await getProductBySlug(slug);
  if (!p) return {};
  return {
    title: bothNames(p),
    description: (await getPlainText(p.summaryBn)) || undefined,
    openGraph: { images: p.images[0]?.url ? [p.images[0].url] : undefined },
  };
}

const box = "rounded-xl bg-white shadow-sm ring-1 ring-sand-dark/40";
const section = "mt-4 scroll-mt-24 p-4 md:mt-5 md:p-6 lg:scroll-mt-44";
const jump = "rounded-md bg-sand px-5 py-2.5 text-sm font-semibold hover:bg-paddy-light";

export default function ProductPage(props: PageProps<"/product/[slug]">) {
  return (
    <Suspense fallback={<ProductSkeleton />}>
      <ProductContent params={props.params} />
    </Suspense>
  );
}

function ProductSkeleton() {
  return (
    <Container className="grid gap-8 py-10 lg:grid-cols-2">
      <div className="aspect-square animate-pulse rounded-3xl bg-sand" />
      <div className="space-y-4">
        <div className="h-10 w-3/4 animate-pulse rounded-xl bg-sand" />
        <div className="h-8 w-1/3 animate-pulse rounded-xl bg-sand" />
        <div className="h-32 animate-pulse rounded-xl bg-sand" />
      </div>
    </Container>
  );
}

async function ProductContent({ params }: { params: PageProps<"/product/[slug]">["params"] }) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();
  const [related, reviews, summaryHtml, descriptionHtml] = await Promise.all([
    getRelatedProducts(product.categoryId, product.category.parentId, product.id),
    getReviews(product.id),
    getDescriptionHtml(product.summaryBn),
    getDescriptionHtml(product.descriptionBn),
  ]);

  const description = descriptionHtml || summaryHtml;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: bothNames(product),
    description: (await getPlainText(product.summaryBn)) || undefined,
    brand: { "@type": "Brand", name: product.brand || site.nameEn },
    aggregateRating: reviews.count ? { "@type": "AggregateRating", ratingValue: reviews.average.toFixed(1), reviewCount: reviews.count } : undefined,
    offers: product.variants.map((v) => ({
      "@type": "Offer",
      priceCurrency: "BDT",
      price: v.price,
      name: v.label,
      availability: v.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
    })),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <Container className="py-3 md:py-5">
        <nav className="mb-3 flex flex-wrap items-center gap-1.5 text-sm text-ink-soft" aria-label="Breadcrumb">
          <Link href="/" className="hover:text-paddy">হোম</Link> ›
          {product.category.parent && (
            <>
              <Link href={`/collection/${product.category.parent.slug}`} className="hover:text-paddy">{product.category.parent.nameBn}</Link> ›
            </>
          )}
          <Link href={`/collection/${product.category.slug}`} className="hover:text-paddy">{product.category.nameBn}</Link> ›
          <span className="text-ink">{product.nameBn}</span>
        </nav>

        <ProductDetail
          product={{
            id: product.id,
            slug: product.slug,
            nameBn: product.nameBn,
            nameEn: product.nameEn,
            summaryHtml,
            brand: product.brand || site.nameEn,
            art: product.art,
            artColor: product.artColor,
            images: product.images.map((i) => ({ url: i.url, alt: i.alt })),
            variants: product.variants.map((v) => ({
              id: v.id,
              label: v.label,
              price: v.price,
              comparePrice: v.comparePrice,
              stock: v.stock,
            })),
          }}
        />

        <nav aria-label="পণ্যের তথ্য" className={`mt-4 flex gap-2 p-2 md:mt-6 ${box}`}>
          {description && <a href="#description" className={jump}>বিবরণ</a>}
          <a href="#reviews" className={jump}>রিভিউ ({bn(reviews.count)})</a>
        </nav>

        {description && (
          <section id="description" className={`${section} ${box}`}>
            <h2 className="underlined text-lg font-bold">পণ্যের বিবরণ</h2>
            <div className="rich-text mt-5 text-sm text-ink-soft md:text-base" dangerouslySetInnerHTML={{ __html: description }} />
          </section>
        )}

        <section id="reviews" aria-label="রিভিউ" className={`${section} ${box}`}>
          <Reviews productId={product.id} data={reviews} />
        </section>
      </Container>

      {related.length > 0 && (
        <Container className="pb-10 pt-3 md:pb-14 md:pt-4">
          <div className="mb-4 flex items-center justify-between gap-4 border-b border-sand-dark/60 pb-3">
            <h2 className="text-xl font-bold">সম্পর্কিত পণ্য</h2>
            <Link href="/products" className="shrink-0 py-1 text-sm font-semibold text-price hover:underline">আরও পণ্য →</Link>
          </div>
          <ul className="grid grid-cols-2 gap-3 md:grid-cols-4 lg:grid-cols-5 lg:gap-4">
            {related.map((p, i) => (
              // the fifth one only fits on computers
              <li key={p.id} className={i === 4 ? "max-lg:hidden" : ""}><SmallProductCard product={p} /></li>
            ))}
          </ul>
        </Container>
      )}
      <FloatingCart />
    </>
  );
}

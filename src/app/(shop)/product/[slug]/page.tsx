import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Container, Icon } from "@/components/shop/Misc";
import { ProductGrid } from "@/components/shop/ProductCard";
import { ProductDetail } from "@/components/shop/ProductDetail";
import { getDescriptionHtml, getProductBySlug, getProductSlugs, getRelatedProducts } from "@/lib/data";
import { bothNames } from "@/lib/format";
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
    description: p.summaryBn ?? undefined,
    openGraph: { images: p.images[0]?.url ? [p.images[0].url] : undefined },
  };
}

const promises = [
  { icon: "leaf", title: "সরাসরি উৎস থেকে", text: "উৎপাদকের কাছ থেকে নিজেরা সংগ্রহ করি" },
  { icon: "shield", title: "ভেজালমুক্ত", text: "কোনো কেমিক্যাল, রং বা প্রিজারভেটিভ নয়" },
  { icon: "cash", title: "দেখে নিয়ে মূল্য", text: "হাতে পেয়ে যাচাই করে টাকা দিন" },
  { icon: "truck", title: "সারাদেশে ডেলিভারি", text: "যত্ন করে প্যাক করে পাঠাই" },
];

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
  const [related, descriptionHtml] = await Promise.all([
    getRelatedProducts(product.categoryId, product.category.parentId, product.id),
    getDescriptionHtml(product.descriptionBn),
  ]);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: bothNames(product),
    description: product.summaryBn,
    brand: { "@type": "Brand", name: product.brand || site.nameEn },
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
      <Container className="py-4 md:py-10">
        <nav className="mb-4 flex md:mb-6 flex-wrap items-center gap-1 text-sm text-ink-soft" aria-label="Breadcrumb">
          <Link href="/" className="hover:text-paddy">হোম</Link> /
          {product.category.parent && (
            <>
              <Link href={`/collection/${product.category.parent.slug}`} className="hover:text-paddy">{product.category.parent.nameBn}</Link> /
            </>
          )}
          <Link href={`/collection/${product.category.slug}`} className="hover:text-paddy">{product.category.nameBn}</Link> /
          <span className="text-ink">{product.nameBn}</span>
        </nav>

        <ProductDetail
          product={{
            id: product.id,
            slug: product.slug,
            nameBn: product.nameBn,
            nameEn: product.nameEn,
            summaryBn: product.summaryBn,
            descriptionHtml,
            brand: product.brand,
            art: product.art,
            artColor: product.artColor,
            categoryNameBn: product.category.nameBn,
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
      </Container>

      <section className="bg-sand py-8 md:py-12">
        <Container>
          <h2 className="mb-6 text-2xl font-bold md:mb-8 md:text-3xl">
            আমাদের <span className="circled font-display font-normal">প্রতিশ্রুতি</span>
          </h2>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {promises.map((p) => (
              <div key={p.title} className="rounded-2xl bg-cream p-4 md:p-5">
                <span className="grid h-11 w-11 place-items-center rounded-full bg-turmeric/30 text-paddy">
                  <Icon name={p.icon} />
                </span>
                <p className="mt-3 font-semibold">{p.title}</p>
                <p className="mt-1 text-sm text-ink-soft">{p.text}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {related.length > 0 && (
        <Container className="py-8 md:py-12">
          <div className="mb-6 flex items-end justify-between gap-4 md:mb-8">
            <h2 className="text-2xl font-bold md:text-3xl">
              আমাদের <span className="circled font-display font-normal">আরও কিছু পণ্য</span>
            </h2>
            <Link href={`/collection/${product.category.slug}`} className="shrink-0 border-b-2 border-ink pb-1 text-sm font-semibold">
              আরও দেখুন
            </Link>
          </div>
          <ProductGrid products={related} />
        </Container>
      )}
    </>
  );
}

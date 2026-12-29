import Image from "next/image";
import Link from "next/link";
import { ProductArt } from "@/components/art/ProductArt";
import { VillageScene } from "@/components/art/VillageScene";
import { BannerSlider } from "@/components/shop/BannerSlider";
import { HeroStories } from "@/components/shop/HeroStories";
import { Container, Icon, TrustBadges } from "@/components/shop/Misc";
import { ProductGrid } from "@/components/shop/ProductCard";
import { SectionHeading } from "@/components/shop/SectionHeading";
import { getAllProducts, getBanners, getCategories, getFeaturedProducts } from "@/lib/data";
import { slotRatio } from "@/lib/banners";
import { site } from "@/lib/site";

function EditorialBanner({
  en,
  bn,
  text,
  href,
  art,
  color,
  flip = false,
}: {
  en: string;
  bn: string;
  text: string;
  href: string;
  art: string;
  color: string;
  flip?: boolean;
}) {
  return (
    <section className="relative my-6 overflow-hidden md:my-16 bg-gradient-to-br from-[#143820] via-[#245a33] to-[#5a8f45] text-cream">
      <VillageScene className="absolute inset-x-0 bottom-0 h-full w-full opacity-30" tone="pale" />
      <Container className={`relative flex flex-col items-center gap-4 py-10 md:flex-row md:gap-6 md:py-20 ${flip ? "md:flex-row-reverse" : ""}`}>
        <ProductArt art={art} color={color} backdrop={false} className="h-40 w-40 shrink-0 drop-shadow-2xl md:h-72 md:w-72" />
        <div className={`max-w-xl text-center ${flip ? "md:text-left" : "md:text-left"}`}>
          <p className="font-latin text-sm font-semibold tracking-[0.3em] text-turmeric">{en}</p>
          <h2 className="mt-3 font-display text-4xl md:mt-5 md:text-6xl">{bn}</h2>
          <p className="mt-3 opacity-90 md:mt-4 md:text-lg">{text}</p>
          <Link href={href} className="mt-6 inline-flex items-center gap-2 rounded-full bg-cream px-6 py-3 font-semibold text-ink hover:bg-turmeric">
            এখনই কিনুন <Icon name="arrow" className="h-4 w-4" />
          </Link>
        </div>
      </Container>
    </section>
  );
}

export default async function HomePage() {
  const [categories, hot, products, banners] = await Promise.all([
    getCategories(),
    getFeaturedProducts(3),
    getAllProducts(),
    getBanners(),
  ]);
  const mainBanners = banners.filter((b) => b.slot === "MAIN");
  const sideBanners = banners.filter((b) => b.slot === "SIDE");
  const mainRatio = slotRatio("MAIN", mainBanners[0]?.ratio);
  const sideRatio = slotRatio("SIDE", sideBanners[0]?.ratio);
  const heroProducts = hot.map((p) => ({
    slug: p.slug,
    nameBn: p.nameBn,
    summaryBn: p.summaryBn,
    art: p.art,
    artColor: p.artColor,
    image: p.images[0]?.url ?? null,
  }));

  return (
    <>
      {/* Hero */}
      <section className="bg-cream pb-4 pt-4 md:pt-6">
        <Container>
          {/* for search engines and screen readers */}
          <h1 className="sr-only">{site.nameBn} — {site.taglineBn}</h1>
          {mainBanners.length > 0 ? (
            // columns as wide as the pictures' shapes, so both end up the same height with nothing cut off
            <div
              className={`grid gap-3 md:gap-4 ${sideBanners.length > 0 ? "md:grid-cols-[var(--banner-cols)]" : ""}`}
              style={{ "--banner-cols": `${mainRatio}fr ${sideRatio}fr` } as React.CSSProperties}
            >
              <BannerSlider slot="MAIN" ratio={mainRatio} banners={mainBanners} sizes={sideBanners.length > 0 ? "(min-width: 768px) 80vw, 100vw" : "100vw"} />
              {sideBanners.length > 0 && (
                <BannerSlider slot="SIDE" ratio={sideRatio} banners={sideBanners} sizes="(min-width: 768px) 40vw, 100vw" intervalMs={7000} />
              )}
            </div>
          ) : (
            <HeroStories products={heroProducts} />
          )}
        </Container>
      </section>

      {/* Categories */}
      <section className="py-7 md:py-10">
        <Container>
          <h2 className="mb-6 text-center text-2xl font-bold md:mb-8 md:text-4xl">
            আমাদের <span className="circled font-display font-normal">ক্যাটাগরি</span>
          </h2>
          <div className="flex flex-wrap justify-center gap-x-4 gap-y-5 md:gap-10">
            {categories.map((c) => (
              <Link key={c.id} href={`/collection/${c.slug}`} className="group flex w-[calc((100%-2rem)/3)] flex-col items-center text-center sm:w-32 md:w-40">
                <span className="relative grid aspect-square w-full place-items-center overflow-hidden rounded-full bg-sand ring-2 ring-transparent transition group-hover:ring-turmeric">
                  {c.imageUrl ? (
                    <Image src={c.imageUrl} alt="" fill sizes="(min-width: 768px) 160px, 128px" className="object-cover transition group-hover:scale-110" />
                  ) : (
                    <ProductArt art={c.art} backdrop={false} className="h-[80%] w-[80%] transition group-hover:scale-110" />
                  )}
                </span>
                <span className="mt-3 font-semibold leading-tight">{c.nameBn}</span>
                <span className="font-latin text-[11px] uppercase tracking-wider text-ink-soft">{c.nameEn}</span>
              </Link>
            ))}
          </div>
        </Container>
      </section>

      {/* The whole range: small enough to show at once */}
      <section className="py-6 md:py-14">
        <Container>
          <SectionHeading en="OUR PRODUCTS" bn="আমাদের পণ্য" href="/products" />
          <ProductGrid products={products.slice(0, 12)} columns={3} />
        </Container>
      </section>

      <EditorialBanner
        en="PURE MILK"
        bn="খাঁটি দুধ"
        text="পানি না মেশানো খাঁটি দুধ — খাওয়া, পায়েস, দই কিংবা এক কাপ ঘন চায়ের জন্য।"
        href="/collection/milk-eggs"
        art="milk"
        color="#8FA3AD"
      />

      <EditorialBanner
        en="COLD PRESSED MUSTARD OIL"
        bn="সরিষার তেল"
        text="কাঠের ঘানিতে ধীরে ভাঙা দেশি সরিষা — ঝাঁঝ আর ঘ্রাণ দুটোই অটুট।"
        href="/collection/oil"
        art="bottle"
        color="#B8860B"
        flip
      />

      {/* Why us */}
      <section className="py-6 md:py-12">
        <Container>
          <div className="grain rounded-3xl bg-paddy px-4 py-8 text-cream md:rounded-[2rem] md:px-12 md:py-12">
            <h2 className="text-center text-2xl font-bold md:text-4xl">
              কেন <span className="font-display font-normal text-turmeric">খাঁটি বিক্রয়?</span>
            </h2>
            <p className="mx-auto mt-3 max-w-2xl text-center opacity-80">
              আমরা মধ্যস্বত্বভোগী নই — উৎপাদক আর আপনার মাঝে একটি বিশ্বস্ত সেতু।
            </p>
            <div className="mt-6 rounded-2xl bg-cream p-4 text-ink md:mt-10 md:p-6">
              <TrustBadges />
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}

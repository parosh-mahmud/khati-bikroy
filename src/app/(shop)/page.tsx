import Link from "next/link";
import { ProductArt } from "@/components/art/ProductArt";
import { VillageScene } from "@/components/art/VillageScene";
import { HeroStories } from "@/components/shop/HeroStories";
import { Container, Icon, TrustBadges } from "@/components/shop/Misc";
import { ProductGrid } from "@/components/shop/ProductCard";
import { SectionHeading } from "@/components/shop/SectionHeading";
import { getCategories, getFeaturedProducts, getNewProducts, getProductsByCategory } from "@/lib/data";

const catColors = ["#9A4A1C", "#E2A21B", "#C77A0E", "#D8A228", "#B3261E", "#C9781A", "#8A7A55", "#A23B2A"];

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
    <section className="relative my-16 overflow-hidden bg-gradient-to-br from-[#143820] via-[#245a33] to-[#5a8f45] text-cream">
      <VillageScene className="absolute inset-x-0 bottom-0 h-full w-full opacity-30" tone="pale" />
      <Container className={`relative flex flex-col items-center gap-6 py-14 md:flex-row md:py-20 ${flip ? "md:flex-row-reverse" : ""}`}>
        <ProductArt art={art} color={color} backdrop={false} className="h-56 w-56 shrink-0 drop-shadow-2xl md:h-72 md:w-72" />
        <div className={`max-w-xl text-center ${flip ? "md:text-left" : "md:text-left"}`}>
          <p className="font-latin text-sm font-semibold tracking-[0.3em] text-turmeric">{en}</p>
          <h2 className="mt-2 font-display text-5xl md:text-6xl">{bn}</h2>
          <p className="mt-4 text-lg opacity-90">{text}</p>
          <Link href={href} className="mt-6 inline-flex items-center gap-2 rounded-full bg-cream px-6 py-3 font-semibold text-ink hover:bg-turmeric">
            এখনই কিনুন <Icon name="arrow" className="h-4 w-4" />
          </Link>
        </div>
      </Container>
    </section>
  );
}

export default async function HomePage() {
  const [categories, featured, latest] = await Promise.all([getCategories(), getFeaturedProducts(8), getNewProducts(8)]);
  const perCategory = await Promise.all(
    categories.map(async (c) => ({ category: c, products: await getProductsByCategory(c.slug, 4) })),
  );
  const sections = perCategory.filter((s) => s.products.length > 0);
  const firstHalf = sections.slice(0, 3);
  const secondHalf = sections.slice(3);

  return (
    <>
      {/* Hero */}
      <section className="bg-cream pb-10 pt-8 md:pt-12">
        <Container>
          <div className="mb-8 flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <h1 className="font-display text-6xl leading-[1.05] text-paddy-dark md:text-8xl">
                দেশের খাঁটি
                <br />
                <span className="marker">স্বাদ</span>, ঘরে বসে
              </h1>
              <p className="mt-4 max-w-xl text-lg text-ink-soft md:text-xl">
                গাছির খেজুর রস, মৌয়ালের মধু, খামারির ঘি — গ্রামের উৎপাদকের কাছ থেকে সরাসরি আপনার দরজায়।
              </p>
            </div>
            <Link
              href="/products"
              className="inline-flex shrink-0 items-center gap-3 self-start rounded-full bg-paddy-dark px-8 py-4 text-lg font-semibold text-cream transition hover:bg-paddy md:self-auto"
            >
              অর্ডার করুন <Icon name="arrow" />
            </Link>
          </div>
          <HeroStories />
        </Container>
      </section>

      {/* Categories */}
      <section className="py-10">
        <Container>
          <h2 className="mb-8 text-center text-3xl font-bold md:text-4xl">
            আমাদের <span className="circled font-display font-normal">ক্যাটাগরি</span>
          </h2>
          <div className="scrollbar-none -mx-4 flex gap-4 overflow-x-auto px-4 pb-2 md:mx-0 md:grid md:grid-cols-8 md:px-0">
            {categories.map((c, i) => (
              <Link key={c.id} href={`/collection/${c.slug}`} className="group flex w-28 shrink-0 flex-col items-center text-center md:w-auto">
                <span className="grid aspect-square w-full place-items-center overflow-hidden rounded-full bg-sand ring-2 ring-transparent transition group-hover:ring-turmeric">
                  <ProductArt art={c.art} color={catColors[i % catColors.length]} backdrop={false} className="h-[80%] w-[80%] transition group-hover:scale-110" />
                </span>
                <span className="mt-3 font-semibold leading-tight">{c.nameBn}</span>
                <span className="font-latin text-[11px] uppercase tracking-wider text-ink-soft">{c.nameEn}</span>
              </Link>
            ))}
          </div>
        </Container>
      </section>

      {/* Best sellers */}
      {featured.length > 0 && (
        <section className="py-10 md:py-14">
          <Container>
            <SectionHeading en="BEST SELLERS" bn="সবচেয়ে জনপ্রিয়" href="/products" />
            <ProductGrid products={featured} />
          </Container>
        </section>
      )}

      <EditorialBanner
        en="PURE COW GHEE"
        bn="গাওয়া ঘি"
        text="বাঘাবাড়ির খামারির দেশি গরুর দুধের সর জ্বাল দিয়ে তৈরি দানাদার, সুগন্ধি ঘি।"
        href="/product/gawa-ghee"
        art="jar"
        color="#D8A228"
      />

      {/* New arrivals */}
      <section className="py-10 md:py-14">
        <Container>
          <SectionHeading en="NEWLY ADDED" bn="নতুন পণ্য" href="/products" linkLabel="আরও দেখুন" />
          <ProductGrid products={latest} />
        </Container>
      </section>

      {firstHalf.map(({ category, products }) => (
        <section key={category.id} className="py-8 md:py-12">
          <Container>
            <SectionHeading en={category.nameEn} bn={category.nameBn} href={`/collection/${category.slug}`} />
            <ProductGrid products={products} />
          </Container>
        </section>
      ))}

      <EditorialBanner
        en="SUNDARBANS WILD HONEY"
        bn="সুন্দরবনের মধু"
        text="মৌয়ালরা গভীর বন থেকে চাক কেটে সংগ্রহ করেন — কাঁচা, অপরিশোধিত ও প্রাকৃতিক।"
        href="/product/sundarbans-honey"
        art="bottle"
        color="#C77A0E"
        flip
      />

      {secondHalf.map(({ category, products }) => (
        <section key={category.id} className="py-8 md:py-12">
          <Container>
            <SectionHeading en={category.nameEn} bn={category.nameBn} href={`/collection/${category.slug}`} />
            <ProductGrid products={products} />
          </Container>
        </section>
      ))}

      {/* Why us */}
      <section className="py-12">
        <Container>
          <div className="grain rounded-[2rem] bg-paddy px-6 py-12 text-cream md:px-12">
            <h2 className="text-center text-3xl font-bold md:text-4xl">
              কেন <span className="font-display font-normal text-turmeric">খাঁটি বিক্রয়?</span>
            </h2>
            <p className="mx-auto mt-3 max-w-2xl text-center opacity-80">
              আমরা মধ্যস্বত্বভোগী নই — উৎপাদক আর আপনার মাঝে একটি বিশ্বস্ত সেতু।
            </p>
            <div className="mt-10 rounded-2xl bg-cream p-6 text-ink">
              <TrustBadges />
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}

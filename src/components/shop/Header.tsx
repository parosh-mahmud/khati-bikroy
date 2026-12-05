import Link from "next/link";
import { getCategories } from "@/lib/data";
import { taka } from "@/lib/format";
import { FREE_SHIPPING_THRESHOLD } from "@/lib/site";
import { HeaderActions, MobileMenu } from "./HeaderClient";
import { Container, Logo } from "./Misc";

export async function Header() {
  const categories = await getCategories();
  const nav = categories.map((c) => ({ slug: c.slug, nameBn: c.nameBn, nameEn: c.nameEn }));

  return (
    <>
      <div className="bg-turmeric py-2 text-center text-[13px] font-medium text-ink">
        {taka(FREE_SHIPPING_THRESHOLD)}+ অর্ডারে ফ্রি ডেলিভারি —{" "}
        <Link href="/products" className="font-semibold underline decoration-clay decoration-2 underline-offset-4">
          এখনই কিনুন
        </Link>
      </div>
      <header className="sticky top-0 z-40 border-b border-sand-dark/60 bg-cream/90 backdrop-blur">
        <Container className="flex h-16 items-center justify-between gap-4 md:h-20">
          <div className="flex items-center gap-2">
            <MobileMenu categories={nav} />
            <Logo />
          </div>
          <nav className="hidden items-center gap-5 xl:flex" aria-label="ক্যাটাগরি">
            {nav.slice(0, 5).map((c) => (
              <Link
                key={c.slug}
                href={`/collection/${c.slug}`}
                className="whitespace-nowrap text-[13px] tracking-wide text-ink-soft transition hover:text-paddy"
              >
                <span className="font-latin text-[11px] uppercase tracking-[0.15em]">{c.nameEn}</span>
                <span className="mx-1 text-sand-dark">·</span>
                {c.nameBn}
              </Link>
            ))}
          </nav>
          <HeaderActions />
        </Container>
      </header>
    </>
  );
}

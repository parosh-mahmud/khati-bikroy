import Link from "next/link";
import { getCategories } from "@/lib/data";
import { taka } from "@/lib/format";
import { FREE_SHIPPING_THRESHOLD } from "@/lib/site";
import { HeaderActions, MobileMenu } from "./HeaderClient";
import { Container, Logo } from "./Misc";

export async function Header() {
  const categories = await getCategories();
  const nav = categories.map((c) => ({ slug: c.slug, nameBn: c.nameBn, nameEn: c.nameEn, children: c.children }));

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
              <div key={c.slug} className="group relative py-3">
                <Link
                  href={`/collection/${c.slug}`}
                  className="whitespace-nowrap text-[13px] tracking-wide text-ink-soft transition hover:text-paddy"
                >
                  <span className="font-latin text-[11px] uppercase tracking-[0.15em]">{c.nameEn}</span>
                  <span className="mx-1 text-sand-dark">·</span>
                  {c.nameBn}
                </Link>
                {c.children.length > 0 && (
                  <ul className="invisible absolute left-1/2 top-full min-w-44 -translate-x-1/2 rounded-2xl border border-sand-dark/60 bg-white p-2 opacity-0 shadow-lg transition group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
                    {c.children.map((s) => (
                      <li key={s.id}>
                        <Link href={`/collection/${s.slug}`} className="block whitespace-nowrap rounded-xl px-3 py-2 text-sm hover:bg-paddy-light hover:text-paddy">
                          {s.nameBn}
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </nav>
          <HeaderActions />
        </Container>
      </header>
    </>
  );
}

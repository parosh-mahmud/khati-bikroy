import Form from "next/form";
import Link from "next/link";
import { getCategories } from "@/lib/data";
import { CartLink, MobileMenu } from "./HeaderClient";
import { Container, Icon, Logo } from "./Misc";

function SearchForm({ className = "" }: { className?: string }) {
  return (
    <Form action="/products" role="search" className={`h-11 overflow-hidden rounded-lg border border-paddy bg-white focus-within:ring-2 focus-within:ring-paddy/30 ${className}`}>
      <input
        type="search"
        name="q"
        required
        aria-label="পণ্য খুঁজুন"
        placeholder="পণ্য খুঁজুন — মাছ, হাঁস, দুধ..."
        className="min-w-0 flex-1 bg-transparent px-4 text-base outline-none"
      />
      <button type="submit" aria-label="খুঁজুন" className="grid w-14 shrink-0 place-items-center bg-paddy text-cream hover:bg-paddy-dark">
        <Icon name="search" />
      </button>
    </Form>
  );
}

const barLink = "flex h-12 items-center gap-1.5 whitespace-nowrap px-4 text-[17px] font-medium transition hover:bg-paddy-dark";

export async function Header() {
  const categories = await getCategories();
  const nav = categories.map((c) => ({ slug: c.slug, nameBn: c.nameBn, nameEn: c.nameEn, children: c.children }));
  // main categories, each followed by the subcategories an admin put in the bar
  const bar = nav.flatMap((c) => [c, ...c.children.filter((s) => s.inMenu).map((s) => ({ ...s, children: [] as typeof c.children }))]);

  return (
    <>
      <header className="sticky top-0 z-40 bg-white shadow-sm">
        <Container className="flex h-16 items-center justify-between gap-4 md:h-20 md:gap-8">
          <div className="flex shrink-0 items-center gap-2">
            <MobileMenu categories={nav} />
            <Logo />
          </div>
          <SearchForm className="hidden max-w-md flex-1 md:flex" />
          <div className="flex shrink-0 items-center gap-2 lg:gap-5">
            <Link href="/track-order" className="hidden items-center gap-2 font-medium hover:text-paddy md:flex" aria-label="অর্ডার ট্র্যাক">
              <Icon name="truck" className="h-6 w-6" />
              <span className="hidden lg:inline">অর্ডার ট্র্যাক</span>
            </Link>
            <CartLink />
          </div>
        </Container>

        <nav className="hidden bg-paddy text-cream lg:block" aria-label="ক্যাটাগরি">
          <Container>
            <ul className="flex flex-wrap justify-center">
              <li>
                <Link href="/" className={barLink}>
                  হোম
                </Link>
              </li>
              {bar.map((c) => (
                <li key={c.slug} className="group relative">
                  <Link href={`/collection/${c.slug}`} className={barLink}>
                    {c.nameBn}
                    {c.children.length > 0 && <Icon name="chevron" className="h-4 w-4" />}
                  </Link>
                  {c.children.length > 0 && (
                    <ul className="invisible absolute left-0 top-full z-10 min-w-52 rounded-b-xl bg-white py-2 text-ink opacity-0 shadow-lg ring-1 ring-sand-dark/60 transition group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
                      {c.children.map((s) => (
                        <li key={s.id}>
                          <Link href={`/collection/${s.slug}`} className="block whitespace-nowrap px-4 py-2 hover:bg-paddy-light hover:text-paddy">
                            {s.nameBn}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              ))}
              <li>
                <Link href="/products" className={barLink}>সব পণ্য</Link>
              </li>
            </ul>
          </Container>
        </nav>
      </header>
      {/* On phones the search box sits under the header and scrolls away, to leave room for products */}
      <div className="bg-white px-4 py-3 md:hidden">
        <SearchForm className="flex" />
      </div>
    </>
  );
}

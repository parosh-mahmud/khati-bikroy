import type { Metadata } from "next";
import { PageTitle } from "@/components/admin/AdminUI";
import { BannerForm } from "@/components/admin/BannerForm";
import { requireAdmin } from "@/lib/auth";
import { BANNER_SLOTS, bannerSlot } from "@/lib/banners";
import { getCategoryOptions } from "@/lib/categories";
import { db } from "@/lib/db";

export const metadata: Metadata = { title: "Banners" };

export default async function AdminBannersPage() {
  await requireAdmin();
  const [banners, products, categories, slugs] = await Promise.all([
    db.banner.findMany({ orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }] }),
    db.product.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: "asc" }, { nameEn: "asc" }],
      select: { slug: true, nameBn: true, images: { orderBy: { sortOrder: "asc" }, select: { id: true, url: true } } },
    }),
    getCategoryOptions(),
    db.category.findMany({ where: { isActive: true }, select: { id: true, slug: true } }),
  ]);
  const slugOf = new Map(slugs.map((c) => [c.id, c.slug]));

  const links = [
    { href: "/products", label: "All products" },
    ...categories.filter((c) => slugOf.has(c.id)).map((c) => ({ href: `/collection/${slugOf.get(c.id)}`, label: `Category: ${c.nameBn}` })),
    ...products.map((p) => ({ href: `/product/${p.slug}`, label: `Product: ${p.nameBn}` })),
  ];
  const photos = products.flatMap((p) => p.images.map((i) => ({ id: i.id, url: i.url, name: p.nameBn, href: `/product/${p.slug}` })));

  return (
    <>
      <PageTitle title="Banners" />
      <p className="-mt-3 mb-6 max-w-2xl text-sm text-gray-600">
        These show at the top of the homepage. Add two or more in one place and they slide by themselves. Until there is an active big banner, the
        homepage shows the best seller cards instead.
      </p>
      <div className="space-y-10">
        {BANNER_SLOTS.map((slot) => {
          const list = banners.filter((b) => b.slot === slot);
          return (
            <section key={slot} aria-labelledby={`slot-${slot}`}>
              <h2 id={`slot-${slot}`} className="font-semibold">{bannerSlot[slot].label}</h2>
              <p className="mb-3 text-xs text-gray-500">
                Good size: {bannerSlot[slot].size} pixels, but the whole picture always shows. The banner takes the shape of the first picture, so use the same size for all pictures here.{" "}
                {slot === "MAIN" ? "Keep writing large, because phones show this small." : "Shows beside the big banner on computers and below it on phones."}
              </p>
              <div className="space-y-3">
                {list.map((b) => (
                  <BannerForm key={b.id} slot={slot} banner={b} links={links} photos={photos} />
                ))}
                {/* the key gives an empty form again after each new banner */}
                <BannerForm key={`new-${list.at(-1)?.id}-${list.length}`} slot={slot} links={links} photos={photos} />
              </div>
            </section>
          );
        })}
      </div>
    </>
  );
}

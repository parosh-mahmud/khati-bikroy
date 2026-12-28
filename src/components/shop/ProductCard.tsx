import Link from "next/link";
import type { ProductWithRelations } from "@/lib/data";
import { discountPercent, taka } from "@/lib/format";
import { FREE_DELIVERY } from "@/lib/site";
import { AddToCartButton } from "./AddToCartButton";
import { OrderNowButton } from "./OrderNowButton";
import { ProductImage } from "./ProductImage";

export function ProductCard({ product }: { product: ProductWithRelations }) {
  const v = product.variants[0];
  if (!v) return null;
  const off = discountPercent(v.price, v.comparePrice);
  const image = product.images[0]?.url ?? null;
  const soldOut = product.variants.every((x) => x.stock <= 0);

  return (
    <article className="group flex flex-col">
      <Link
        href={`/product/${product.slug}`}
        className="relative block aspect-square overflow-hidden rounded-2xl bg-white ring-1 ring-sand-dark/50 transition group-hover:ring-paddy/40"
      >
        <div className="absolute inset-0 transition duration-500 group-hover:scale-105">
          <ProductImage whole image={image} alt={product.nameBn} art={product.art} artColor={product.artColor} />
        </div>
        {off > 0 && (
          <span className="absolute left-3 top-3 rounded-full bg-clay px-2.5 py-1 text-xs font-semibold text-white">
            -{off}%
          </span>
        )}
        {product.origin && (
          <span className="absolute bottom-3 left-3 rounded-full bg-cream/90 px-2.5 py-1 text-[11px] font-medium text-paddy backdrop-blur">
            উৎস: {product.origin}
          </span>
        )}
      </Link>

      <div className="mt-3 flex flex-1 flex-col">
        <Link href={`/product/${product.slug}`} className="line-clamp-1 font-semibold leading-snug hover:text-paddy">
          {product.nameBn}
          {product.nameEn && <span className="font-latin text-[13px] font-medium uppercase tracking-wide text-ink-soft"> | {product.nameEn}</span>}
        </Link>
        <div className="mt-1.5 flex flex-wrap items-center gap-2">
          <span className="text-lg font-bold text-clay">{taka(v.price)}</span>
          {v.comparePrice && v.comparePrice > v.price && (
            <>
              <span className="text-sm text-ink-soft line-through">{taka(v.comparePrice)}</span>
              <span className="rounded-full bg-turmeric/30 px-2 py-0.5 text-[11px] font-semibold">
                সাশ্রয় {taka(v.comparePrice - v.price)}
              </span>
            </>
          )}
        </div>
        <p className="mt-0.5 text-xs text-ink-soft">{v.label}{product.variants.length > 1 ? " থেকে" : ""}{FREE_DELIVERY && <span className="font-semibold text-paddy"> · ফ্রি ডেলিভারি</span>}</p>
        <div className="mt-auto grid gap-2 pt-3 sm:grid-cols-2">
          <AddToCartButton
            variant="outline"
            soldOut={soldOut}
            item={{
              variantId: v.id,
              productId: product.id,
              slug: product.slug,
              nameBn: product.nameBn,
              nameEn: product.nameEn,
              label: v.label,
              price: v.price,
              comparePrice: v.comparePrice,
              image,
              art: product.art,
              artColor: product.artColor,
              maxQty: Math.max(v.stock, 0),
            }}
          />
          <OrderNowButton
            product={{
              nameBn: product.nameBn,
              image,
              art: product.art,
              artColor: product.artColor,
              variants: product.variants.map(({ id, label, price, stock }) => ({ id, label, price, stock })),
            }}
          />
        </div>
      </div>
    </article>
  );
}

export function ProductGrid({ products, columns = 4 }: { products: ProductWithRelations[]; columns?: 3 | 4 }) {
  return (
    <div className={`grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 ${columns === 4 ? "lg:grid-cols-4" : "lg:gap-x-6"}`}>
      {products.map((p) => (
        <ProductCard key={p.id} product={p} />
      ))}
    </div>
  );
}

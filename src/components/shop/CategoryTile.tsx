import Image from "next/image";
import { ProductArt } from "@/components/art/ProductArt";

/** A category's picture, or its drawing, in the middle of a white rounded tile. Give the size with className. */
export function CategoryTile({ category, sizes, eager = false, className = "" }: {
  category: { imageUrl: string | null; art: string };
  sizes: string;
  eager?: boolean;
  className?: string;
}) {
  return (
    <span className={`grid aspect-square place-items-center rounded-[24%] border border-sand-dark bg-white shadow-sm ${className}`}>
      <span className="relative grid h-[66%] w-[66%] place-items-center transition duration-300 group-hover:scale-110">
        {category.imageUrl ? (
          <Image src={category.imageUrl} alt="" fill loading={eager ? "eager" : "lazy"} sizes={sizes} className="rounded-[12%] object-contain" />
        ) : (
          <ProductArt art={category.art} backdrop={false} className="h-full w-full" />
        )}
      </span>
    </span>
  );
}

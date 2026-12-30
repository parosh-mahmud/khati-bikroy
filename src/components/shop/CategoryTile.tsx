import Image from "next/image";
import { ProductArt } from "@/components/art/ProductArt";

/** A category's picture filling a circle, or its drawing when it has none. Give the size with className. */
export function CategoryTile({ category, sizes, eager = false, className = "" }: {
  category: { imageUrl: string | null; art: string };
  sizes: string;
  eager?: boolean;
  className?: string;
}) {
  return (
    <span className={`relative grid aspect-square place-items-center overflow-hidden rounded-full bg-gradient-to-b from-white to-sand shadow-[0_6px_16px_-4px_rgb(27_71_41/0.35)] ring-[3px] ring-white transition duration-300 group-hover:-translate-y-1 group-hover:ring-turmeric ${className}`}>
      {category.imageUrl ? (
        <Image src={category.imageUrl} alt="" fill loading={eager ? "eager" : "lazy"} sizes={sizes} className="object-cover transition duration-300 group-hover:scale-105" />
      ) : (
        <ProductArt art={category.art} backdrop={false} className="h-[76%] w-[76%] transition duration-300 group-hover:scale-105" />
      )}
    </span>
  );
}

import Image from "next/image";
import { ProductArt } from "@/components/art/ProductArt";

type Props = {
  image?: string | null;
  alt: string;
  art: string;
  artColor: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
};

/** Shows the uploaded photo when present, otherwise the product illustration. */
export function ProductImage({ image, alt, art, artColor, className, sizes, priority }: Props) {
  if (image) {
    return (
      <Image
        src={image}
        alt={alt}
        fill
        sizes={sizes ?? "(min-width: 1024px) 25vw, 50vw"}
        className={`object-cover ${className ?? ""}`}
        priority={priority}
      />
    );
  }
  return <ProductArt art={art} color={artColor} className={`h-full w-full ${className ?? ""}`} />;
}

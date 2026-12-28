import Image from "next/image";
import { ProductArt } from "@/components/art/ProductArt";
import { WholePicture } from "./WholePicture";

type Props = {
  image?: string | null;
  alt: string;
  art: string;
  artColor: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
  /** show all of the photo instead of cropping it to the box */
  whole?: boolean;
};

/** Shows the uploaded photo when present, otherwise the product illustration. */
export function ProductImage({ image, alt, art, artColor, className, sizes, priority, whole }: Props) {
  if (image && whole) {
    return (
      <WholePicture
        src={image}
        alt={alt}
        sizes={sizes ?? "(min-width: 1024px) 25vw, 50vw"}
        className={className}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : "auto"}
      />
    );
  }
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

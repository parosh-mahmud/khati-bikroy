import Image, { type ImageProps } from "next/image";

/**
 * Fills its (positioned, overflow-hidden) box without cutting anything off the picture.
 * When the shapes differ, a soft blurred copy fills the space left over.
 */
export function WholePicture({ alt, className = "", ...props }: Omit<ImageProps, "fill">) {
  return (
    <>
      <Image src={props.src} alt="" aria-hidden fill sizes="64px" className="scale-125 object-cover opacity-60 blur-xl" />
      <Image {...props} alt={alt} fill className={`object-contain ${className}`} />
    </>
  );
}

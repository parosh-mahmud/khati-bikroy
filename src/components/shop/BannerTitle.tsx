/** Title written over a banner picture that has no writing of its own. */
export function BannerTitle({ title }: { title: string }) {
  return (
    <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent px-4 pb-6 pt-12 md:px-7 md:pb-9">
      <span className="line-clamp-2 font-display text-2xl leading-snug text-cream md:text-4xl">{title}</span>
    </span>
  );
}

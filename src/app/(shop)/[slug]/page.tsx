import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Container } from "@/components/shop/Misc";
import { infoPages } from "@/content/pages";

export function generateStaticParams() {
  return Object.keys(infoPages).map((slug) => ({ slug }));
}

export async function generateMetadata(props: PageProps<"/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const page = infoPages[slug];
  return page ? { title: page.title } : {};
}

export default function InfoPage(props: PageProps<"/[slug]">) {
  return (
    <Suspense fallback={<Container className="max-w-3xl py-12"><div className="h-72 animate-pulse rounded-3xl bg-sand" /></Container>}>
      <InfoContent params={props.params} />
    </Suspense>
  );
}

async function InfoContent({ params }: { params: PageProps<"/[slug]">["params"] }) {
  const { slug } = await params;
  const page = Object.hasOwn(infoPages, slug) ? infoPages[slug] : null;
  if (!page) notFound();

  return (
    <Container className="max-w-3xl py-12">
      <p className="font-latin text-[11px] uppercase tracking-[0.3em] text-ink-soft">{page.titleEn}</p>
      <h1 className="mt-1 text-4xl font-bold md:text-5xl">
        <span className="marker font-display font-normal">{page.title}</span>
      </h1>
      <div className="mt-8 space-y-6 rounded-3xl bg-white p-6 leading-relaxed ring-1 ring-sand-dark/50 md:p-10">
        {page.blocks.map((b, i) => (
          <div key={i}>
            {b.h && <h2 className="mb-2 text-xl font-semibold text-paddy">{b.h}</h2>}
            {b.p && <p className="text-ink-soft">{b.p}</p>}
            {b.list && (
              <ul className="list-disc space-y-1.5 pl-5 text-ink-soft">
                {b.list.map((li) => (
                  <li key={li}>{li}</li>
                ))}
              </ul>
            )}
          </div>
        ))}
      </div>
    </Container>
  );
}

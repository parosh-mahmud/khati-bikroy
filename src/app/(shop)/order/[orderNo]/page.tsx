import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Container, Icon, WhatsAppIcon } from "@/components/shop/Misc";
import { site, whatsappLink } from "@/lib/site";

export const metadata: Metadata = { title: "অর্ডার সফল", robots: { index: false } };

export default function OrderSuccessPage(props: PageProps<"/order/[orderNo]">) {
  return (
    <Container className="py-16">
      <Suspense fallback={<div className="mx-auto h-96 max-w-xl animate-pulse rounded-3xl bg-sand" />}>
        <OrderThanks params={props.params} />
      </Suspense>
    </Container>
  );
}

async function OrderThanks({ params }: { params: PageProps<"/order/[orderNo]">["params"] }) {
  const { orderNo } = await params;
  const no = decodeURIComponent(orderNo).replace(/[^A-Za-z0-9]/g, "").slice(0, 20);

  return (
    <>
      <div className="mx-auto max-w-xl rounded-3xl bg-white p-8 text-center ring-1 ring-sand-dark/50 md:p-12">
        <span className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-paddy text-cream">
          <Icon name="check" className="h-10 w-10" />
        </span>
        <h1 className="mt-6 font-display text-4xl text-paddy">ধন্যবাদ!</h1>
        <p className="mt-2 text-lg">আপনার অর্ডার সফলভাবে গ্রহণ করা হয়েছে।</p>
        <p className="mt-6 text-sm text-ink-soft">অর্ডার নম্বর</p>
        <p className="font-latin text-3xl font-bold tracking-wider">{no}</p>
        <p className="mt-6 text-ink-soft">
          অর্ডার নিশ্চিত করতে আমাদের প্রতিনিধি শিগগিরই আপনাকে ফোন করবেন। অর্ডার নম্বরটি সংরক্ষণ করুন।
        </p>
        <div className="mt-8 grid gap-3 sm:grid-cols-2">
          <Link href={`/track-order?orderNo=${no}`} className="flex h-12 items-center justify-center rounded-xl bg-turmeric font-semibold text-ink">
            অর্ডার ট্র্যাক করুন
          </Link>
          <Link href="/products" className="flex h-12 items-center justify-center rounded-xl border-2 border-ink font-semibold">
            আরও কেনাকাটা
          </Link>
        </div>
        <a
          href={whatsappLink(`আমার অর্ডার নম্বর ${no}`)}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 inline-flex items-center gap-2 text-sm text-ink-soft hover:text-paddy"
        >
          <WhatsAppIcon className="h-4 w-4" /> প্রশ্ন থাকলে হোয়াটসঅ্যাপ করুন · {site.phone}
        </a>
      </div>
    </>
  );
}

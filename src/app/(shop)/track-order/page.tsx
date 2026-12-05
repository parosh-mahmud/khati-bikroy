import type { Metadata } from "next";
import { Suspense } from "react";
import { TrackOrderForm } from "@/components/shop/Forms";
import { Container } from "@/components/shop/Misc";

export const metadata: Metadata = { title: "অর্ডার ট্র্যাক করুন" };

async function TrackWithParams({ searchParams }: { searchParams: PageProps<"/track-order">["searchParams"] }) {
  const { orderNo } = await searchParams;
  return <TrackOrderForm initialOrderNo={typeof orderNo === "string" ? orderNo : ""} />;
}

export default function TrackOrderPage(props: PageProps<"/track-order">) {
  return (
    <Container className="max-w-3xl py-12">
      <h1 className="text-4xl font-bold">
        অর্ডার <span className="marker font-display font-normal">ট্র্যাক</span> করুন
      </h1>
      <p className="mb-8 mt-2 text-ink-soft">অর্ডার নম্বর ও যে মোবাইল নম্বর দিয়ে অর্ডার করেছেন তা দিন।</p>
      <Suspense fallback={<div className="h-24 animate-pulse rounded-3xl bg-sand" />}>
        <TrackWithParams searchParams={props.searchParams} />
      </Suspense>
    </Container>
  );
}

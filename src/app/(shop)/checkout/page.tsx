import type { Metadata } from "next";
import { CheckoutView } from "@/components/shop/CartUI";
import { Container } from "@/components/shop/Misc";

export const metadata: Metadata = { title: "চেকআউট", robots: { index: false } };

export default function CheckoutPage() {
  return (
    <Container className="py-10">
      <h1 className="mb-2 text-4xl font-bold">
        <span className="marker font-display font-normal">চেকআউট</span>
      </h1>
      <p className="mb-8 text-ink-soft">কোনো অ্যাকাউন্ট লাগবে না — শুধু নাম, নম্বর আর ঠিকানা দিন।</p>
      <CheckoutView />
    </Container>
  );
}

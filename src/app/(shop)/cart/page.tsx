import type { Metadata } from "next";
import { CartView } from "@/components/shop/CartUI";
import { Container } from "@/components/shop/Misc";

export const metadata: Metadata = { title: "কার্ট" };

export default function CartPage() {
  return (
    <Container className="py-10">
      <h1 className="mb-8 text-4xl font-bold">
        আপনার <span className="marker font-display font-normal">কার্ট</span>
      </h1>
      <CartView />
    </Container>
  );
}

import { CartHydrator, CartToast } from "@/components/shop/CartUI";
import { Footer } from "@/components/shop/Footer";
import { Header } from "@/components/shop/Header";

export default function ShopLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
      <CartHydrator />
      <CartToast />
    </>
  );
}

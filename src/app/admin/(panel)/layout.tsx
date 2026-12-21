import type { Metadata } from "next";
import Link from "next/link";
import { logout } from "@/app/admin/actions";
import { Logo } from "@/components/shop/Misc";

// Admin pages read cookies + live DB data on every request; instant
// client navigation is not needed for an internal panel.
export const instant = false;

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s · Admin" },
  robots: { index: false },
};

const nav = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/orders", label: "Orders" },
  { href: "/admin/products", label: "Products" },
  { href: "/admin/categories", label: "Categories" },
];

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <div className="flex min-h-screen flex-1 flex-col bg-gray-50 font-latin text-gray-900 md:flex-row print:block print:bg-white">
      <aside className="border-b border-gray-200 bg-white md:w-60 md:shrink-0 md:border-b-0 md:border-r print:hidden">
        <div className="flex items-center justify-between p-4 md:block md:p-6">
          <Logo />
          <p className="hidden pt-1 text-xs text-gray-500 md:block">Admin panel</p>
        </div>
        <nav className="flex gap-1 overflow-x-auto px-3 pb-3 md:flex-col md:px-3">
          {nav.map((n) => (
            <Link key={n.href} href={n.href} className="whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium text-gray-700 hover:bg-paddy-light hover:text-paddy">
              {n.label}
            </Link>
          ))}
          <Link href="/" target="_blank" className="whitespace-nowrap rounded-lg px-3 py-2 text-sm text-gray-500 hover:bg-gray-100">
            View store ↗
          </Link>
          <form action={logout}>
            <button className="w-full whitespace-nowrap rounded-lg px-3 py-2 text-left text-sm text-gray-500 hover:bg-gray-100">Log out</button>
          </form>
        </nav>
      </aside>
      <div className="min-w-0 flex-1 p-4 md:p-8 print:p-0">{children}</div>
    </div>
  );
}

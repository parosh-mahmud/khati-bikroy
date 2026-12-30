import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { logout } from "@/app/admin/actions";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { AdminMenu } from "@/components/admin/AdminMenu";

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
  { href: "/admin/orders/buying", label: "Buying list" },
  { href: "/admin/customers", label: "Customers" },
  { href: "/admin/products", label: "Products" },
  { href: "/admin/categories", label: "Categories" },
  { href: "/admin/banners", label: "Banners" },
];

const linkCls = "whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium text-gray-700 hover:bg-paddy-light hover:text-paddy";

/** Streams in after the session check, so the rest of the panel isn't blocked. */
async function SuperAdminLink() {
  const me = await requireAdmin();
  return me.role === "SUPER_ADMIN" ? <Link href="/admin/admins" className={linkCls}>Admins</Link> : null;
}

async function ReviewsLink() {
  await requireAdmin();
  const waiting = await db.review.count({ where: { status: "PENDING" } });
  return (
    <Link href="/admin/reviews" className={linkCls}>
      Reviews{waiting > 0 && <span className="ml-2 rounded-full bg-clay px-2 py-0.5 text-xs font-bold text-white" aria-label={`${waiting} waiting`}>{waiting}</span>}
    </Link>
  );
}

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <div className="flex min-h-screen flex-1 flex-col bg-gray-50 font-latin text-gray-900 md:flex-row print:block print:bg-white">
      <AdminMenu>
          {nav.map((n) => (
            <Link key={n.href} href={n.href} className={linkCls}>
              {n.label}
            </Link>
          ))}
          <Suspense fallback={<Link href="/admin/reviews" className={linkCls}>Reviews</Link>}>
            <ReviewsLink />
          </Suspense>
          <Suspense fallback={null}>
            <SuperAdminLink />
          </Suspense>
          <Link href="/admin/account" className="whitespace-nowrap rounded-lg px-3 py-2 text-sm text-gray-500 hover:bg-gray-100">
            My account
          </Link>
          <Link href="/" target="_blank" className="whitespace-nowrap rounded-lg px-3 py-2 text-sm text-gray-500 hover:bg-gray-100">
            View store ↗
          </Link>
          <form action={logout}>
            <button className="w-full whitespace-nowrap rounded-lg px-3 py-2 text-left text-sm text-gray-500 hover:bg-gray-100">Log out</button>
          </form>
      </AdminMenu>
      <div className="min-w-0 flex-1 p-4 md:p-8 print:p-0">{children}</div>
    </div>
  );
}

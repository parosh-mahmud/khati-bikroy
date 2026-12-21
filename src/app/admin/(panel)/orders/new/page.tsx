import type { Metadata } from "next";
import Link from "next/link";
import { PageTitle } from "@/components/admin/AdminUI";
import { ManualOrderForm } from "@/components/admin/ManualOrderForm";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";

export const metadata: Metadata = { title: "New order" };

export default async function NewOrderPage() {
  await requireAdmin();
  const products = await db.product.findMany({
    where: { isActive: true, category: { isActive: true } },
    orderBy: [{ category: { sortOrder: "asc" } }, { sortOrder: "asc" }],
    select: {
      nameBn: true,
      nameEn: true,
      variants: { orderBy: { sortOrder: "asc" }, select: { id: true, label: true, price: true, stock: true } },
    },
  });
  const options = products.flatMap((p) => p.variants.map((v) => ({ ...v, nameBn: p.nameBn, nameEn: p.nameEn })));

  return (
    <>
      <Link href="/admin/orders" className="text-sm text-gray-500 hover:text-paddy">← Orders</Link>
      <PageTitle title="New order" />
      <ManualOrderForm options={options} />
    </>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { PageTitle } from "@/components/admin/AdminUI";
import { ProductForm } from "@/components/admin/ProductForm";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";

export const metadata: Metadata = { title: "New product" };

export default async function NewProductPage() {
  await requireAdmin();
  const categories = await db.category.findMany({ orderBy: { sortOrder: "asc" }, select: { id: true, nameBn: true, nameEn: true } });

  return (
    <>
      <Link href="/admin/products" className="text-sm text-gray-500 hover:text-paddy">← Products</Link>
      <PageTitle title="New product" />
      {categories.length === 0 ? (
        <p>
          Create a <Link href="/admin/categories" className="text-paddy underline">category</Link> first.
        </p>
      ) : (
        <ProductForm categories={categories} />
      )}
    </>
  );
}

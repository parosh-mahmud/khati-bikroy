import type { Metadata } from "next";
import { PageTitle } from "@/components/admin/AdminUI";
import { CategoryForm } from "@/components/admin/ClientBits";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";

export const metadata: Metadata = { title: "Categories" };

export default async function AdminCategoriesPage() {
  await requireAdmin();
  const categories = await db.category.findMany({
    orderBy: { sortOrder: "asc" },
    include: { _count: { select: { products: true } } },
  });

  return (
    <>
      <PageTitle title="Categories" />
      <div className="space-y-3">
        {categories.map((c) => (
          <CategoryForm
            key={c.id}
            category={{
              id: c.id,
              nameBn: c.nameBn,
              nameEn: c.nameEn,
              slug: c.slug,
              taglineBn: c.taglineBn,
              art: c.art,
              sortOrder: c.sortOrder,
              isActive: c.isActive,
              productCount: c._count.products,
            }}
          />
        ))}
      </div>
      <h2 className="mb-3 mt-8 font-semibold">Add new category</h2>
      <CategoryForm />
    </>
  );
}

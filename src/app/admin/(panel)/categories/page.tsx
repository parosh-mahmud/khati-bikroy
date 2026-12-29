import type { Metadata } from "next";
import { PageTitle } from "@/components/admin/AdminUI";
import { CategoryForm } from "@/components/admin/ClientBits";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";

export const metadata: Metadata = { title: "Categories" };

export default async function AdminCategoriesPage() {
  await requireAdmin();
  const categories = await db.category.findMany({
    orderBy: [{ sortOrder: "asc" }, { nameEn: "asc" }],
    include: { _count: { select: { products: true } } },
  });
  const parents = categories.filter((c) => !c.parentId);
  const form = (c: (typeof categories)[number]) => (
    <CategoryForm
      key={c.id}
      parents={parents}
      category={{
        id: c.id,
        nameBn: c.nameBn,
        nameEn: c.nameEn,
        slug: c.slug,
        parentId: c.parentId,
        taglineBn: c.taglineBn,
        imageUrl: c.imageUrl,
        art: c.art,
        sortOrder: c.sortOrder,
        isActive: c.isActive,
        inMenu: c.inMenu,
        productCount: c._count.products,
      }}
    />
  );

  return (
    <>
      <PageTitle title="Categories" />
      <div className="space-y-6">
        {parents.map((p) => {
          const children = categories.filter((c) => c.parentId === p.id);
          return (
            <section key={p.id} aria-label={p.nameEn}>
              {form(p)}
              <div className="ml-4 mt-2 space-y-2 border-l-2 border-paddy/30 pl-4 md:ml-8">
                {children.map(form)}
                <details>
                  <summary className="cursor-pointer py-1 text-sm font-medium text-paddy">+ Add subcategory to {p.nameBn}</summary>
                  <div className="mt-2">
                    <CategoryForm parents={parents} parentId={p.id} />
                  </div>
                </details>
              </div>
            </section>
          );
        })}
      </div>
      <h2 className="mb-3 mt-8 font-semibold">Add new category</h2>
      <CategoryForm parents={parents} />
    </>
  );
}

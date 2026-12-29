import type { Metadata } from "next";
import Link from "next/link";
import { deleteProduct } from "@/app/admin/actions";
import { btnPrimary, Card, PageTitle } from "@/components/admin/AdminUI";
import { ConfirmSubmit } from "@/components/admin/ClientBits";
import { ProductArt } from "@/components/art/ProductArt";
import { requireAdmin } from "@/lib/auth";
import { getCategoryOptions } from "@/lib/categories";
import { db } from "@/lib/db";

export const metadata: Metadata = { title: "Products" };

export default async function AdminProductsPage() {
  await requireAdmin();
  const [rows, categories] = await Promise.all([
    db.product.findMany({
      include: {
        variants: { orderBy: { sortOrder: "asc" } },
        images: { take: 1, orderBy: { sortOrder: "asc" } },
      },
      orderBy: { sortOrder: "asc" },
    }),
    getCategoryOptions(),
  ]);
  // same order as the store menu: each category, then its subcategories
  const products = categories.flatMap((c) => rows.filter((p) => p.categoryId === c.id).map((p) => ({ ...p, categoryName: c.nameEn })));

  return (
    <>
      <PageTitle title={`Products (${products.length})`}>
        <Link href="/admin/products/new" className={btnPrimary}>+ New product</Link>
      </PageTitle>
      <Card className="overflow-x-auto p-0">
        <table className="stack-table w-full text-sm">
          <thead className="bg-gray-50 text-left text-xs uppercase tracking-wide text-gray-500">
            <tr>
              <th className="px-4 py-3">Product</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Prices</th>
              <th className="px-4 py-3">Stock</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {products.map((p) => (
              <tr key={p.id} className="hover:bg-gray-50">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-cream">
                      {p.images[0] ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={p.images[0].url} alt="" className="h-full w-full object-cover" />
                      ) : (
                        <ProductArt art={p.art} color={p.artColor} className="h-full w-full" />
                      )}
                    </div>
                    <div>
                      <Link href={`/admin/products/${p.id}`} className="font-semibold hover:text-paddy">{p.nameEn || p.nameBn}</Link>
                      {p.nameEn && <p className="font-sans text-xs text-gray-500">{p.nameBn}</p>}
                    </div>
                  </div>
                </td>
                <td data-label="Category" className="px-4 py-3">{p.categoryName}</td>
                <td data-label="Prices" className="px-4 py-3 text-xs">
                  {p.variants.map((v) => (
                    <div key={v.id}><span className="font-sans">{v.label}</span>: ৳{v.price}</div>
                  ))}
                </td>
                <td data-label="Stock" className="px-4 py-3 text-xs">
                  {p.variants.map((v) => (
                    <div key={v.id} className={v.stock < 10 ? "font-semibold text-red-600" : ""}>{v.stock}</div>
                  ))}
                </td>
                <td data-label="Status" className="px-4 py-3">
                  <span className={`rounded-full px-2 py-0.5 text-xs ${p.isActive ? "bg-emerald-100 text-emerald-800" : "bg-gray-200 text-gray-600"}`}>
                    {p.isActive ? "Active" : "Hidden"}
                  </span>
                  {p.isFeatured && <span className="rounded-full md:ml-1 bg-amber-100 px-2 py-0.5 text-xs text-amber-800">Best seller</span>}
                </td>
                <td className="px-4 py-3">
                  <div className="flex gap-3 max-md:gap-6 max-md:[&_a]:py-2 max-md:[&_button]:py-2 md:justify-end">
                    <Link href={`/admin/products/${p.id}`} className="text-paddy">Edit</Link>
                    <Link href={`/product/${p.slug}`} target="_blank" className="text-gray-500">View</Link>
                    <form action={deleteProduct}>
                      <input type="hidden" name="id" value={p.id} />
                      <ConfirmSubmit message={`Delete "${p.nameEn || p.nameBn}"? Products with past orders are hidden instead.`} className="text-red-600">
                        Delete
                      </ConfirmSubmit>
                    </form>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </>
  );
}

import Link from "next/link";
import { notFound } from "next/navigation";
import { PageTitle } from "@/components/admin/AdminUI";
import { ProductForm } from "@/components/admin/ProductForm";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";

export default async function EditProductPage(props: PageProps<"/admin/products/[id]">) {
  await requireAdmin();
  const { id } = await props.params;
  const [product, categories] = await Promise.all([
    db.product.findUnique({
      where: { id },
      include: { variants: { orderBy: { sortOrder: "asc" } }, images: { orderBy: { sortOrder: "asc" } } },
    }),
    db.category.findMany({ orderBy: { sortOrder: "asc" }, select: { id: true, nameBn: true, nameEn: true } }),
  ]);
  if (!product) notFound();

  return (
    <>
      <Link href="/admin/products" className="text-sm text-gray-500 hover:text-paddy">← Products</Link>
      <PageTitle title={`Edit: ${product.nameEn}`}>
        <Link href={`/product/${product.slug}`} target="_blank" className="text-sm text-paddy">View in store ↗</Link>
      </PageTitle>
      <ProductForm
        categories={categories}
        initial={{
          id: product.id,
          nameBn: product.nameBn,
          nameEn: product.nameEn,
          slug: product.slug,
          categoryId: product.categoryId,
          summaryBn: product.summaryBn ?? "",
          descriptionBn: product.descriptionBn ?? "",
          origin: product.origin ?? "",
          art: product.art,
          artColor: product.artColor,
          isFeatured: product.isFeatured,
          isActive: product.isActive,
          sortOrder: product.sortOrder,
          variants: product.variants.map((v) => ({ id: v.id, label: v.label, price: v.price, comparePrice: v.comparePrice, stock: v.stock })),
          images: product.images.map((i) => ({ url: i.url, alt: i.alt })),
        }}
      />
    </>
  );
}

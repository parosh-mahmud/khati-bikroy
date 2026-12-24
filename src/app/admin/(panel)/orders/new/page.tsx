import type { Metadata } from "next";
import Link from "next/link";
import { PageTitle } from "@/components/admin/AdminUI";
import { ManualOrderForm } from "@/components/admin/ManualOrderForm";
import { requireAdmin } from "@/lib/auth";
import { getCustomer } from "@/lib/customers";
import { db } from "@/lib/db";
import { normalizePhone } from "@/lib/format";

export const metadata: Metadata = { title: "New order" };

export default async function NewOrderPage(props: PageProps<"/admin/orders/new">) {
  await requireAdmin();
  const { phone } = await props.searchParams; // set by "New order" on a customer
  const normalized = typeof phone === "string" ? normalizePhone(phone) : null;
  const customer = normalized ? await getCustomer({ phone: normalized }) : null;
  const products = await db.product.findMany({
    where: { isActive: true, category: { isActive: true, OR: [{ parentId: null }, { parent: { isActive: true } }] } },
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
      <ManualOrderForm key={customer?.id} options={options} initialCustomer={customer} />
    </>
  );
}

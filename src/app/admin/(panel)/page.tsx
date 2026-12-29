import Link from "next/link";
import { Card, PageTitle, StatusBadge } from "@/components/admin/AdminUI";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { dhakaDay, dhakaToday, formatDate } from "@/lib/format";

const tk = (n: number) => `৳${n.toLocaleString("en-IN")}`;

export default async function AdminDashboard() {
  const admin = await requireAdmin();

  const startOfDay = dhakaDay(dhakaToday())!;

  const [totalOrders, pending, todayOrders, revenue, products, lowStock, recent] = await Promise.all([
    db.order.count(),
    db.order.count({ where: { status: "PENDING" } }),
    db.order.count({ where: { createdAt: { gte: startOfDay } } }),
    db.order.aggregate({ _sum: { total: true, paidAmount: true }, where: { status: "DELIVERED" } }),
    db.product.count({ where: { isActive: true } }),
    db.productVariant.findMany({
      where: { stock: { lt: 10 } },
      include: { product: { select: { id: true, nameEn: true, nameBn: true } } },
      orderBy: { stock: "asc" },
      take: 8,
    }),
    db.order.findMany({ orderBy: { createdAt: "desc" }, take: 8 }),
  ]);

  const stats = [
    { label: "Pending orders", value: pending, href: "/admin/orders?status=PENDING", accent: "text-amber-600" },
    { label: "Orders today", value: todayOrders, href: "/admin/orders" },
    { label: "All orders", value: totalOrders, href: "/admin/orders" },
    { label: "Delivered revenue", value: tk(revenue._sum.total ?? 0), href: "/admin/orders?status=DELIVERED" },
    { label: "Delivered, payment due", value: tk((revenue._sum.total ?? 0) - (revenue._sum.paidAmount ?? 0)), href: "/admin/orders?status=DELIVERED&payment=DUE", accent: "text-rose-700" },
    { label: "Active products", value: products, href: "/admin/products" },
  ];

  return (
    <>
      <PageTitle title={`Welcome, ${admin.name}`} />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-6">
        {stats.map((s) => (
          <Link key={s.label} href={s.href}>
            <Card className="h-full transition hover:ring-paddy/40">
              <p className="text-xs text-gray-500">{s.label}</p>
              <p className={`mt-1 text-2xl font-bold ${s.accent ?? ""}`}>{s.value}</p>
            </Card>
          </Link>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[2fr_1fr]">
        <Card>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-semibold">Recent orders</h2>
            <Link href="/admin/orders" className="text-sm text-paddy">View all →</Link>
          </div>
          {recent.length === 0 ? (
            <p className="py-8 text-center text-sm text-gray-500">No orders yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="stack-table w-full text-sm">
                <tbody className="divide-y divide-gray-100">
                  {recent.map((o) => (
                    <tr key={o.id}>
                      <td className="py-2.5">
                        <Link href={`/admin/orders/${o.id}`} className="font-medium text-paddy">{o.orderNo}</Link>
                        <p className="text-xs text-gray-500">{formatDate(o.createdAt)}</p>
                      </td>
                      <td data-label="Customer" className="py-2.5">{o.customerName}</td>
                      <td data-label="Total" className="py-2.5 font-medium">{tk(o.total)}</td>
                      <td data-label="Status" className="py-2.5 text-right"><StatusBadge status={o.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        <Card>
          <h2 className="mb-3 font-semibold">Low stock (&lt; 10)</h2>
          {lowStock.length === 0 ? (
            <p className="text-sm text-gray-500">All good.</p>
          ) : (
            <ul className="divide-y divide-gray-100 text-sm">
              {lowStock.map((v) => (
                <li key={v.id} className="flex justify-between py-2">
                  <Link href={`/admin/products/${v.product.id}`} className="hover:text-paddy">
                    {v.product.nameEn || v.product.nameBn} <span className="text-gray-500">({v.label})</span>
                  </Link>
                  <span className={v.stock <= 0 ? "font-semibold text-red-600" : "text-amber-600"}>{v.stock}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </>
  );
}

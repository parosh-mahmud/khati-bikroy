import type { Metadata } from "next";
import { Card, PageTitle } from "@/components/admin/AdminUI";
import { AdminRow, NewAdminForm } from "@/components/admin/AdminUsers";
import { requireSuperAdmin } from "@/lib/auth";
import { db } from "@/lib/db";

export const metadata: Metadata = { title: "Admins" };

export default async function AdminsPage() {
  const me = await requireSuperAdmin();
  const admins = await db.adminUser.findMany({
    orderBy: [{ isActive: "desc" }, { role: "desc" }, { createdAt: "asc" }],
    select: { id: true, name: true, email: true, role: true, isActive: true, lastLoginAt: true },
  });

  return (
    <>
      <PageTitle title="Admins" />
      <Card className="mb-6">
        <h2 className="mb-3 font-semibold">Add admin</h2>
        <NewAdminForm />
        <p className="mt-3 text-xs text-gray-500">
          Admins run orders, products and categories. Super admins can also manage admins. Disabling, deleting or resetting a password signs that admin out immediately.
        </p>
      </Card>
      <Card className="overflow-x-auto p-0">
        <table className="stack-table w-full text-sm">
          <thead className="bg-gray-50 text-left text-xs uppercase tracking-wide text-gray-500">
            <tr>
              <th className="px-4 py-3">Admin</th>
              <th className="px-4 py-3">Last login</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {admins.map((a) => (
              <AdminRow key={`${a.id}-${a.role}-${a.isActive}`} admin={a} isMe={a.id === me.sub} />
            ))}
          </tbody>
        </table>
      </Card>
    </>
  );
}

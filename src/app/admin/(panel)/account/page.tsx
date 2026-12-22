import type { Metadata } from "next";
import { Card, PageTitle } from "@/components/admin/AdminUI";
import { ChangePasswordForm, roleLabel } from "@/components/admin/AdminUsers";
import { requireAdmin } from "@/lib/auth";

export const metadata: Metadata = { title: "My account" };

export default async function AccountPage() {
  const me = await requireAdmin();
  return (
    <>
      <PageTitle title="My account" />
      <Card className="max-w-xl">
        <p className="font-medium">{me.name}</p>
        <p className="mb-5 text-sm text-gray-500">{me.email} · {roleLabel[me.role]}</p>
        <h2 className="mb-3 font-semibold">Change password</h2>
        <ChangePasswordForm />
      </Card>
    </>
  );
}

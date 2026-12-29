"use client";

import { useActionState, useState } from "react";
import { changeOwnPassword, createAdmin, manageAdmin } from "@/app/admin/admin-users";
import { formatDate } from "@/lib/format";
import { btnGhost, btnPrimary, inputCls } from "./AdminUI";

export const roleLabel = { SUPER_ADMIN: "Super admin", ADMIN: "Admin" } as const;

function Status({ state }: { state: { error?: string; ok?: boolean } | undefined }) {
  if (state?.error) return <p role="alert" className="text-sm text-clay">{state.error}</p>;
  if (state?.ok) return <p className="text-sm text-paddy">Saved ✓</p>;
  return null;
}

export function NewAdminForm() {
  const [state, action, pending] = useActionState(createAdmin, undefined);
  return (
    <form action={action} className="grid gap-3 md:grid-cols-[1fr_1fr_1fr_auto_auto] md:items-end">
      <label className="text-sm">
        <span className="mb-1 block font-medium">Name</span>
        <input name="name" required className={inputCls} />
      </label>
      <label className="text-sm">
        <span className="mb-1 block font-medium">Email</span>
        <input name="email" type="email" required autoComplete="off" className={inputCls} />
      </label>
      <label className="text-sm">
        <span className="mb-1 block font-medium">Password (min 8)</span>
        <input name="password" type="password" required minLength={8} autoComplete="new-password" className={inputCls} />
      </label>
      <label className="text-sm">
        <span className="mb-1 block font-medium">Role</span>
        <select name="role" defaultValue="ADMIN" className={inputCls}>
          <option value="ADMIN">{roleLabel.ADMIN}</option>
          <option value="SUPER_ADMIN">{roleLabel.SUPER_ADMIN}</option>
        </select>
      </label>
      <button disabled={pending} className={btnPrimary}>{pending ? "Adding..." : "Add admin"}</button>
      <div className="md:col-span-5"><Status state={state} /></div>
    </form>
  );
}

type Admin = { id: string; name: string; email: string; role: string; isActive: boolean; lastLoginAt: Date | null };

export function AdminRow({ admin, isMe }: { admin: Admin; isMe: boolean }) {
  const [state, action, pending] = useActionState(manageAdmin, undefined);
  const [resetting, setResetting] = useState(false);

  return (
    <tr className={`align-top ${admin.isActive ? "" : "bg-gray-50 text-gray-500"}`}>
      <td className="px-4 py-3">
        <p className="font-medium">{admin.name} {isMe && <span className="text-xs text-gray-500">(you)</span>}</p>
        <p className="text-xs text-gray-500">{admin.email}</p>
      </td>
      <td data-label="Last login" className="px-4 py-3 text-xs">{admin.lastLoginAt ? formatDate(admin.lastLoginAt) : "Never"}</td>
      <td className="px-4 py-3" colSpan={isMe ? 2 : 1}>
        {isMe ? (
          <p className="text-sm">{roleLabel[admin.role as keyof typeof roleLabel] ?? admin.role} · change your password in My account</p>
        ) : (
          <form action={action}>
            <input type="hidden" name="id" value={admin.id} />
            <input type="hidden" name="intent" value="role" />
            <select
              name="role"
              defaultValue={admin.role}
              aria-label={`Role of ${admin.email}`}
              className={`${inputCls} !w-36`}
              onChange={(e) => e.currentTarget.form?.requestSubmit()}
            >
              <option value="ADMIN">{roleLabel.ADMIN}</option>
              <option value="SUPER_ADMIN">{roleLabel.SUPER_ADMIN}</option>
            </select>
          </form>
        )}
      </td>
      {!isMe && (
        <td className="space-y-2 px-4 py-3">
          <div className="flex flex-wrap gap-2">
            <form action={action}>
              <input type="hidden" name="id" value={admin.id} />
              <button name="intent" value="toggle" disabled={pending} className={btnGhost}>
                {admin.isActive ? "Disable" : "Enable"}
              </button>
            </form>
            <button type="button" className={btnGhost} onClick={() => setResetting((r) => !r)}>Reset password</button>
            <form action={action}>
              <input type="hidden" name="id" value={admin.id} />
              <button
                name="intent"
                value="delete"
                disabled={pending}
                className={`${btnGhost} text-clay`}
                onClick={(e) => {
                  if (!confirm(`Delete admin ${admin.email}? They will lose access immediately.`)) e.preventDefault();
                }}
              >
                Delete
              </button>
            </form>
          </div>
          {resetting && (
            <form action={action} className="flex gap-2" onSubmit={() => setResetting(false)}>
              <input type="hidden" name="id" value={admin.id} />
              <input type="hidden" name="intent" value="reset" />
              <input name="password" type="password" required minLength={8} autoComplete="new-password" placeholder="New password (min 8)" aria-label={`New password for ${admin.email}`} className={inputCls} />
              <button disabled={pending} className={btnPrimary}>Save</button>
            </form>
          )}
          <Status state={state} />
        </td>
      )}
    </tr>
  );
}

export function ChangePasswordForm() {
  const [state, action, pending] = useActionState(changeOwnPassword, undefined);
  return (
    <form action={action} className="max-w-sm space-y-3">
      {(
        [
          ["current", "Current password", "current-password"],
          ["password", "New password (min 8)", "new-password"],
          ["confirm", "Repeat new password", "new-password"],
        ] as const
      ).map(([name, label, auto]) => (
        <label key={name} className="block text-sm">
          <span className="mb-1 block font-medium">{label}</span>
          <input name={name} type="password" required autoComplete={auto} className={inputCls} />
        </label>
      ))}
      {state?.ok ? <p className="text-sm text-paddy">Password changed ✓ Other devices were signed out.</p> : <Status state={state} />}
      <button disabled={pending} className={btnPrimary}>{pending ? "Saving..." : "Change password"}</button>
    </form>
  );
}

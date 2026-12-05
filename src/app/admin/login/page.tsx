import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "@/components/admin/ClientBits";
import { Logo } from "@/components/shop/Misc";

export const metadata: Metadata = { title: "Admin login", robots: { index: false } };

async function LoginWithNext({ searchParams }: { searchParams: PageProps<"/admin/login">["searchParams"] }) {
  const { next } = await searchParams;
  return <LoginForm next={typeof next === "string" && next.startsWith("/admin") ? next : "/admin"} />;
}

export default function AdminLoginPage(props: PageProps<"/admin/login">) {
  return (
    <main className="grid flex-1 place-items-center bg-sand px-4 py-16">
      <div className="w-full max-w-sm rounded-2xl bg-white p-8 shadow-sm ring-1 ring-black/5">
        <div className="mb-6 flex flex-col items-center gap-2">
          <Logo />
          <p className="text-sm text-gray-500">Admin panel</p>
        </div>
        <Suspense fallback={null}>
          <LoginWithNext searchParams={props.searchParams} />
        </Suspense>
      </div>
    </main>
  );
}

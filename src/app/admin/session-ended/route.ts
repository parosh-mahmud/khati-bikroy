import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SESSION_COOKIE } from "@/lib/auth";

/** Clears a cookie whose admin was disabled, deleted or had the password reset. */
export async function GET() {
  (await cookies()).delete(SESSION_COOKIE);
  redirect("/admin/login");
}

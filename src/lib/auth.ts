import { jwtVerify, SignJWT } from "jose";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";

export const SESSION_COOKIE = "kb_admin";
const MAX_AGE = 60 * 60 * 24 * 7; // 7 days

export const ADMIN_ROLES = ["SUPER_ADMIN", "ADMIN"] as const;
export type AdminRole = (typeof ADMIN_ROLES)[number];

/** What the signed cookie holds. `v` must match AdminUser.sessionVersion. */
export type SessionToken = { sub: string; email: string; name: string; v: number };
export type AdminSession = { sub: string; email: string; name: string; role: AdminRole };

function secretKey() {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 16) {
    throw new Error("AUTH_SECRET env var is missing or too short");
  }
  return new TextEncoder().encode(secret);
}

export async function signSession(payload: SessionToken) {
  return new SignJWT({ email: payload.email, name: payload.name, v: payload.v })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(payload.sub)
    .setIssuedAt()
    .setExpirationTime(`${MAX_AGE}s`)
    .sign(secretKey());
}

/** Checks the cookie signature only (no database). Used by proxy.ts. */
export async function verifySession(token: string | undefined): Promise<SessionToken | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secretKey(), { algorithms: ["HS256"] });
    if (!payload.sub) return null;
    return { sub: payload.sub, email: String(payload.email), name: String(payload.name), v: Number(payload.v ?? 0) };
  } catch {
    return null;
  }
}

export async function setSessionCookie(session: SessionToken) {
  const token = await signSession(session);
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE,
  });
}

export async function clearSessionCookie() {
  (await cookies()).delete(SESSION_COOKIE);
}

/**
 * The signed-in admin, re-checked against the database on every request, so
 * a disabled or deleted admin, or one whose password was reset, is signed
 * out right away and role changes apply immediately.
 */
export const getAdminSession = cache(async (): Promise<AdminSession | null> => {
  const token = await verifySession((await cookies()).get(SESSION_COOKIE)?.value);
  if (!token) return null;
  // imported here so proxy.ts (cookie check only) never loads the database client
  const { db } = await import("@/lib/db");
  const admin = await db.adminUser.findUnique({
    where: { id: token.sub },
    select: { id: true, email: true, name: true, role: true, isActive: true, sessionVersion: true },
  });
  if (!admin?.isActive || admin.sessionVersion !== token.v) return null;
  const role = ADMIN_ROLES.find((r) => r === admin.role) ?? "ADMIN";
  return { sub: admin.id, email: admin.email, name: admin.name, role };
});

/** Use in admin pages and server actions. Signs out when the session is no longer valid. */
export async function requireAdmin() {
  const session = await getAdminSession();
  // the route clears the stale cookie, so the login page doesn't bounce back
  if (!session) redirect("/admin/session-ended");
  return session;
}

/** For pages and actions that only super admins may use. */
export async function requireSuperAdmin() {
  const session = await requireAdmin();
  if (session.role !== "SUPER_ADMIN") redirect("/admin");
  return session;
}

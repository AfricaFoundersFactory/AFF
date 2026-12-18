import type { PlatformRole } from "@/types/domain";
import { getDb } from "@/db/client";
import { userRole } from "@/db/schema";
import { eq } from "drizzle-orm";

/**
 * Reads the platform-wide role for a real (DB-backed) user. Only called
 * from getSession() once DATABASE_URL is confirmed set — never called in
 * the demo-session fallback path.
 */
export async function getUserRole(userId: string): Promise<PlatformRole> {
  const db = getDb();
  const [row] = await db.select().from(userRole).where(eq(userRole.userId, userId)).limit(1);
  return (row?.role as PlatformRole) ?? "founder";
}

export function isSuperAdmin(roles: PlatformRole[]): boolean {
  return roles.includes("super_admin" as PlatformRole);
}

/**
 * Double server-side protection for /admin (mission §20): call this at the
 * top of every admin page/layout in addition to the admin layout's own
 * check, so a single missed guard never grants access — admin routes never
 * appear in the Founder navigation either, by construction (DashboardShell
 * never renders a link into /admin).
 */
export function assertSuperAdmin(session: { user: { roles: PlatformRole[] } } | null): asserts session is {
  user: { roles: PlatformRole[] };
} {
  if (!session || !isSuperAdmin(session.user.roles)) {
    throw new Error("Forbidden: super_admin role required");
  }
}

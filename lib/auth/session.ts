/**
 * Session boundary.
 *
 * Real auth now exists (Better Auth + Postgres, see lib/auth/better-auth.ts
 * and db/schema.ts) but only activates when DATABASE_URL is set. With no
 * database configured — every local dev checkout, this sandbox, CI, and
 * any environment that hasn't provisioned Postgres yet — this module falls
 * back to the same hardcoded demo session the app always had, so the
 * public demo dashboard keeps working exactly as before.
 *
 * Once the owner provisions Postgres on their infrastructure and sets
 * DATABASE_URL + BETTER_AUTH_SECRET (see AFF_R03_AUTH_DB.md), getSession()
 * starts resolving real cookies/sessions automatically — no other file
 * needs to change, every caller already treats `null` as "redirect to
 * sign-in".
 */
import { headers } from "next/headers";
import type { PlatformRole } from "@/types/domain";
import { demoUser } from "@/lib/demo";
import { isDatabaseConfigured } from "@/db/client";
import { getAuth } from "@/lib/auth/better-auth";
import { getUserRole } from "@/lib/auth/rbac";

export type SessionUser = {
  id: string;
  name: string;
  email: string;
  roles: PlatformRole[];
};

export type Session = { user: SessionUser } | null;

export async function getSession(): Promise<Session> {
  if (!isDatabaseConfigured()) {
    return { user: demoUser };
  }

  const result = await getAuth().api.getSession({ headers: await headers() });
  if (!result?.user) return null;

  const role = await getUserRole(result.user.id);

  return {
    user: {
      id: result.user.id,
      name: result.user.name,
      email: result.user.email,
      roles: [role],
    },
  };
}

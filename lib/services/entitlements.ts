import { randomUUID } from "node:crypto";
import { eq, and } from "drizzle-orm";
import { getDb, isDatabaseConfigured } from "@/db/client";
import { entitlement } from "@/db/schema";
import type { EntitlementCode } from "@/types/domain";
import { demoEntitlements, demoId } from "@/lib/demo/bookings";

/**
 * Entitlement grants. This module is the ONLY place allowed to write to the
 * entitlement table/demo store — mission §23: "Un paiement réussi ne doit
 * PAS se contenter d'un état UI client. Activation serveur obligatoire."
 * Server Actions and the payment webhook call `grantEntitlement`; nothing
 * client-side ever marks a code as owned.
 *
 * Idempotent by construction: the DB has a unique index on (userId, code)
 * (db/schema.ts: entitlement_user_code_unique), and the demo store checks
 * for an existing row first. Calling this twice for the same user+code
 * (e.g. a webhook retry) is always a no-op the second time.
 */
export async function grantEntitlement(
  userId: string,
  code: EntitlementCode,
  source: string,
): Promise<{ granted: boolean; alreadyHeld: boolean }> {
  if (!isDatabaseConfigured()) {
    const existing = demoEntitlements.find((e) => e.userId === userId && e.code === code);
    if (existing) return { granted: false, alreadyHeld: true };
    demoEntitlements.push({
      id: demoId("ent"),
      userId,
      code,
      grantedAt: new Date().toISOString(),
      source,
    });
    return { granted: true, alreadyHeld: false };
  }

  const db = getDb();
  const existing = await db
    .select({ id: entitlement.id })
    .from(entitlement)
    .where(and(eq(entitlement.userId, userId), eq(entitlement.code, code)))
    .limit(1);

  if (existing.length > 0) {
    return { granted: false, alreadyHeld: true };
  }

  try {
    await db.insert(entitlement).values({ id: randomUUID(), userId, code, source });
    return { granted: true, alreadyHeld: false };
  } catch {
    // Unique-index race (two concurrent webhook deliveries): the other
    // writer won, which is exactly the idempotent outcome we want.
    return { granted: false, alreadyHeld: true };
  }
}

export async function hasEntitlement(userId: string, code: EntitlementCode): Promise<boolean> {
  if (!isDatabaseConfigured()) {
    return demoEntitlements.some((e) => e.userId === userId && e.code === code);
  }
  const db = getDb();
  const rows = await db
    .select({ id: entitlement.id })
    .from(entitlement)
    .where(and(eq(entitlement.userId, userId), eq(entitlement.code, code)))
    .limit(1);
  return rows.length > 0;
}

export async function listEntitlements(userId: string): Promise<EntitlementCode[]> {
  if (!isDatabaseConfigured()) {
    return demoEntitlements.filter((e) => e.userId === userId).map((e) => e.code);
  }
  const db = getDb();
  const rows = await db.select({ code: entitlement.code }).from(entitlement).where(eq(entitlement.userId, userId));
  return rows.map((r) => r.code as EntitlementCode);
}

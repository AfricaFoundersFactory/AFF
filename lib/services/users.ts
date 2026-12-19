import { getDb, isDatabaseConfigured } from "@/db/client";
import { user as userTable } from "@/db/schema";
import { eq } from "drizzle-orm";
import { demoUser } from "@/lib/demo";

/**
 * Minimal lookup used where a service needs to notify a user by email
 * (payment/booking confirmations) but only has a userId. Follows the same
 * demo-fallback pattern as every other service in lib/services/*.
 */
export async function getUserEmail(userId: string): Promise<string | null> {
  if (!isDatabaseConfigured()) {
    return userId === demoUser.id ? demoUser.email : null;
  }
  const db = getDb();
  const [row] = await db.select({ email: userTable.email }).from(userTable).where(eq(userTable.id, userId)).limit(1);
  return row?.email ?? null;
}

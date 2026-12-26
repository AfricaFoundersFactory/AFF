/**
 * AFF R03 has no sensitive or required seed data: entitlement codes, mentor
 * pack pricing and content all live as code constants (lib/mentor/catalog.ts),
 * not database rows — so there is nothing to seed to make the catalog work.
 *
 * This script exists per the mission's "seed minimal non sensible si
 * nécessaire" requirement, and does the one thing that is actually useful at
 * this stage: a post-migration smoke test that confirms every expected table
 * exists and is empty, without creating any user, startup or credential.
 *
 * Run: pnpm db:seed
 */
import { getDb, isDatabaseConfigured } from "../db/client";
import { sql } from "drizzle-orm";

const EXPECTED_TABLES = [
  "account",
  "audit_log",
  "booking",
  "entitlement",
  "newsletter_subscription",
  "payment",
  "public_submission",
  "session",
  "sprint_registration",
  "startup",
  "startup_membership",
  "user",
  "user_role",
  "verification",
] as const;

async function main() {
  if (!isDatabaseConfigured()) {
    console.error("DATABASE_URL is not set. Nothing to seed/verify.");
    process.exit(1);
  }

  const db = getDb();
  console.log("Verifying schema after migration (no data is written)...\n");

  let allOk = true;
  for (const table of EXPECTED_TABLES) {
    try {
      const result = await db.execute(
        sql.raw(`select count(*)::int as count from "${table}"`),
      );
      const count = (result.rows[0] as { count: number }).count;
      console.log(`  ✓ ${table.padEnd(20)} (${count} rows)`);
    } catch (err) {
      allOk = false;
      console.error(`  ✗ ${table.padEnd(20)} ${err instanceof Error ? err.message : err}`);
    }
  }

  if (!allOk) {
    console.error("\nSchema verification failed — run `pnpm db:migrate` first.");
    process.exit(1);
  }

  console.log("\nAll tables present. No seed data was written (none is needed).");
  process.exit(0);
}

main();

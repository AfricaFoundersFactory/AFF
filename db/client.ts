import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

/**
 * Lazily-created DB connection. Importing this module must never throw and
 * must never require DATABASE_URL to be set — a lot of this app (the public
 * site, the demo dashboard, the whole test suite) runs with no database at
 * all. Only code that actually calls `getDb()` needs a real Postgres
 * instance; everything else keeps working exactly as before.
 */
let pool: Pool | null = null;

export function isDatabaseConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL);
}

export function getDb() {
  if (!process.env.DATABASE_URL) {
    throw new Error(
      "DATABASE_URL is not set — the app is running against in-memory demo data. " +
        "See AFF_R03_AUTH_DB.md for how to provision Postgres and activate real persistence.",
    );
  }
  if (!pool) {
    pool = new Pool({ connectionString: process.env.DATABASE_URL });
  }
  return drizzle(pool, { schema });
}

/**
 * Real connectivity check (not just "is DATABASE_URL set"). Used by the boot-time
 * production guard (instrumentation.ts) and the /api/health/db probe. Never
 * throws — callers decide what to do with a failed ping.
 */
export async function pingDatabase(): Promise<{ ok: boolean; error?: string }> {
  if (!isDatabaseConfigured()) {
    return { ok: false, error: "DATABASE_URL is not set" };
  }
  try {
    const db = getDb();
    await db.execute("select 1");
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : String(err) };
  }
}

/**
 * Fail fast / fail closed: in production, the app must never silently run
 * against in-memory demo stores. Call this once at boot (instrumentation.ts).
 * Throwing here crashes the server process before it serves any request,
 * which is the desired behavior — a production deploy with no reachable
 * Postgres must not come up "successfully" on fake data.
 */
export async function assertProductionDatabaseReady(): Promise<void> {
  if (process.env.NODE_ENV !== "production") return;
  if (process.env.AFF_ALLOW_DEMO_STORE_IN_PRODUCTION === "true") {
    // Explicit, intentional opt-out only — e.g. a staging environment that is
    // labeled NODE_ENV=production for other reasons. Never set this for a real
    // public production deploy.
    return;
  }
  if (!isDatabaseConfigured()) {
    throw new Error(
      "FATAL: NODE_ENV=production but DATABASE_URL is not set. Refusing to start " +
        "against in-memory demo data. Set DATABASE_URL, or explicitly set " +
        "AFF_ALLOW_DEMO_STORE_IN_PRODUCTION=true if this is intentional (e.g. a demo environment).",
    );
  }
  const result = await pingDatabase();
  if (!result.ok) {
    throw new Error(
      `FATAL: NODE_ENV=production but Postgres is unreachable (${result.error}). Refusing to start.`,
    );
  }
}

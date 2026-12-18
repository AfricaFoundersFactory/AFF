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

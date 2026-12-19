/**
 * Next.js instrumentation hook — runs once per server process at boot, before
 * any request is served. Used here purely as a production fail-fast guard:
 * mission rule is that the app must never silently fall back to in-memory
 * demo stores when NODE_ENV=production. See db/client.ts's
 * assertProductionDatabaseReady for the actual check.
 */
export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const { assertProductionDatabaseReady } = await import("./db/client");
    await assertProductionDatabaseReady();
  }
}

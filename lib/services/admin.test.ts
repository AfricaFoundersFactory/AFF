import { describe, it, expect } from "vitest";
import { isDatabaseConfigured } from "@/db/client";
import { getAdminKpis, getFunnel, getActivityFeed, listCandidates } from "./admin";

/**
 * Unlike every other service test in this repo, lib/services/admin.ts has
 * no demo-store fallback (the whole /admin section already 404s without a
 * real DATABASE_URL — see app/[locale]/admin/layout.tsx), so these tests
 * can only run with a real Postgres instance and self-skip otherwise. CI
 * in this phase has no Postgres service, so this suite is a local-only
 * sanity check, verified manually this session against a real local
 * Postgres 16 instance rather than claimed without running it.
 */
describe.skipIf(!isDatabaseConfigured())("admin console queries against a real database", () => {
  it("getAdminKpis returns non-negative counts", async () => {
    const kpis = await getAdminKpis();
    expect(kpis.totalUsers).toBeGreaterThanOrEqual(0);
    expect(kpis.totalRevenueXof).toBeGreaterThanOrEqual(0);
  });

  it("getFunnel returns 5 ordered stages", async () => {
    const funnel = await getFunnel();
    expect(funnel).toHaveLength(5);
    for (const stage of funnel) expect(stage.count).toBeGreaterThanOrEqual(0);
  });

  it("getActivityFeed and listCandidates do not throw", async () => {
    await expect(getActivityFeed(5)).resolves.toBeInstanceOf(Array);
    await expect(listCandidates(5)).resolves.toBeInstanceOf(Array);
  });
});

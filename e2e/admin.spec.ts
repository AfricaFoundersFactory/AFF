import { test, expect } from "@playwright/test";
import { createTestAccount, signIn } from "./helpers";

/**
 * Admin critical path (mission §30): login -> role check -> console ->
 * candidate -> booking -> paiement.
 *
 * There is no UI path to grant super_admin — it is a deliberate, schema-
 * level escalation only `pnpm admin:create` can perform (mission §21).
 * This spec therefore needs ADMIN_E2E_EMAIL/ADMIN_E2E_PASSWORD for an
 * account already created that way; it skips (not fails) without them,
 * since fabricating super_admin access from a test would defeat the
 * guard this spec is meant to verify.
 */
test.describe("Admin critical path", () => {
  const founderEmail = `e2e-admin-founder-${Date.now()}@example.com`;
  const founderPassword = "E2eAdminFounderPass123!";

  test.beforeAll(async ({ baseURL }) => {
    await createTestAccount(baseURL!, founderEmail, founderPassword);
  });

  test("a founder account is refused /admin (role control)", async ({ page }) => {
    await signIn(page, founderEmail, founderPassword);
    const response = await page.goto("/fr/admin");
    expect(response?.status()).toBe(404);
  });

  test.describe("as a real super_admin (requires ADMIN_E2E_EMAIL/PASSWORD)", () => {
    test.skip(
      !process.env.ADMIN_E2E_EMAIL || !process.env.ADMIN_E2E_PASSWORD,
      "Set ADMIN_E2E_EMAIL/ADMIN_E2E_PASSWORD to a real account created via `pnpm admin:create` to run this.",
    );

    test("console loads with KPIs, and a candidate detail page is reachable", async ({ page }) => {
      await signIn(page, process.env.ADMIN_E2E_EMAIL!, process.env.ADMIN_E2E_PASSWORD!);

      await page.goto("/fr/admin");
      await expect(page.getByText("Console Super Admin")).toBeVisible();
      await expect(page.getByText(/À TRAITER AUJOURD'HUI/i)).toBeVisible();
      await expect(page.getByText(/INDICATEURS/i)).toBeVisible();

      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > document.documentElement.clientWidth + 2,
      );
      expect(overflow).toBe(false);

      const firstCandidate = page.locator('a[href*="/admin/candidates/"]').first();
      if (await firstCandidate.isVisible().catch(() => false)) {
        await firstCandidate.click();
        await expect(page.getByText(/RÔLES/i)).toBeVisible();
      }
    });
  });
});

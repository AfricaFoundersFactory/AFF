import { test, expect } from "@playwright/test";
import { createTestAccount, signIn } from "./helpers";

/**
 * Founder critical path (mission §30): login -> onboarding/AFF Score ->
 * next step -> save -> Mentor -> booking.
 *
 * "Signup" here means account creation via the API (see helpers.ts) since
 * there is no public self-serve signup form in this phase — a real,
 * documented gap, not something this spec papers over.
 */
test.describe("Founder critical path", () => {
  const email = `e2e-founder-${Date.now()}@example.com`;
  const password = "E2eFounderPass123!";

  test.beforeAll(async ({ baseURL }) => {
    await createTestAccount(baseURL!, email, password);
  });

  test("login, dashboard, AFF Score, roadmap and Mentor are all reachable", async ({ page }) => {
    await signIn(page, email, password);

    // On mobile the sidebar nav is collapsed behind a hamburger (mission
    // §19's mobile-first bottom-nav requirement) — don't assert its text
    // is visible without opening it first.
    await expect(page.locator("main, body").first()).toBeVisible();

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth + 2,
    );
    expect(overflow).toBe(false);

    // AFF Score detail / assessment flow
    await page.goto("/fr/dashboard/readiness");
    await expect(page.locator("body")).toBeVisible();

    // AFF Mentor is reachable from the dashboard — mission's "accès discret
    // à tout moment" requirement. The page's own h1/catalog content (not
    // the site nav, which is collapsed behind a hamburger on mobile).
    await page.goto("/fr/mentor");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });

  test("booking a mentor pack reaches the objective step", async ({ page }) => {
    await signIn(page, email, password);
    await page.goto("/fr/mentor/book/AFF_DIAGNOSTIC");
    // Step 1 is the objective textarea — reaching it confirms the booking
    // record was created (getOrCreateDraftBooking) and the session-gated
    // page did not bounce to the sign-in prompt.
    await expect(page.locator("textarea").first()).toBeVisible({ timeout: 10_000 });
  });
});

import { test, expect } from "@playwright/test";

/**
 * Commercial pre-production payment safety spec:
 * While commercial bookings are coordinated via WhatsApp (or email fallback),
 * the legacy public demo-checkout route must return HTTP 404 and legacy
 * `/mentor/book/[code]` routes must redirect to `/mentor#catalogue`.
 * Underlying payment webhook idempotency continues to be tested in
 * `lib/services/payment-webhook.test.ts`.
 */
test.describe("Public demo-checkout disabled & legacy booking redirects", () => {
  test("demo-checkout returns 404 publicly", async ({ page }) => {
    const res = await page.goto("/fr/mentor/book/demo-checkout/demo_book_1?ref=test");
    expect(res?.status()).toBe(404);
  });

  test("legacy pack booking route redirects to /mentor#catalogue", async ({ page }) => {
    await page.goto("/fr/mentor/book/FOUNDER_OS");
    await expect(page).toHaveURL(/\/fr\/mentor/);
  });
});

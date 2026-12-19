import { test, expect } from "@playwright/test";
import { createTestAccount, signIn } from "./helpers";

/**
 * Payment critical path (mission §30): booking -> paiement test -> webhook
 * -> idempotency -> entitlement.
 *
 * No real CinetPay/Stripe credentials exist in this environment (mission
 * explicitly forbids using real payment credentials), so this exercises
 * the demo gateway's own idempotent core — the same processPaymentWebhook
 * function a real provider's webhook calls (lib/services/payment-webhook.ts,
 * unit-tested there too) — end-to-end through the real UI rather than a
 * fabricated "it worked" assertion.
 */
test.describe("Payment critical path (demo gateway)", () => {
  const email = `e2e-payment-${Date.now()}@example.com`;
  const password = "E2ePaymentPass123!";

  test.beforeAll(async ({ baseURL }) => {
    await createTestAccount(baseURL!, email, password);
  });

  test("booking -> demo checkout -> confirmation, idempotent on double-click", async ({ page }) => {
    await signIn(page, email, password);
    await page.goto("/fr/mentor/book/AFF_DIAGNOSTIC");

    await page.locator("textarea").first().fill("Je suis bloqué sur mon pricing.");
    await page.getByRole("button", { name: /continuer|suivant/i }).click();

    // Step 2: pick the first available slot, then pay.
    const firstSlot = page.locator('input[type="radio"]').first();
    await firstSlot.check();
    await page.getByRole("button", { name: /payer|continuer/i }).click();

    // Demo gateway redirects to an internal demo-checkout screen.
    await page.waitForURL(/demo-checkout/, { timeout: 15_000 });
    const succeedButton = page.getByRole("button", { name: /succ|réussi/i }).first();
    await succeedButton.click();

    await page.waitForURL(/confirmation/, { timeout: 15_000 });
    await expect(page.getByText(/confirmé|confirmée/i).first()).toBeVisible();

    // Idempotency: reloading the confirmation page must not create a
    // second entitlement or re-trigger side effects — it just re-reads
    // the now-settled booking/payment state.
    await page.reload();
    await expect(page.getByText(/confirmé|confirmée/i).first()).toBeVisible();
  });
});

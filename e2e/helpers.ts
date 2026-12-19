import type { Page } from "@playwright/test";

/**
 * There is no self-serve signup UI in this phase (mission's "Je suis
 * bloqué" -> AFF Score door is self-serve, but creating an *account* is
 * not yet a public form — /join is a lead-capture form, not account
 * creation). Real accounts are created via Better Auth's signUpEmail API
 * (same path pnpm admin:create uses) or payment-triggered flows not yet
 * built. This helper creates a test account the same way, directly
 * against the running server's auth API, so E2E can test everything
 * downstream of login — documented here rather than silently worked
 * around.
 */
export async function createTestAccount(
  baseURL: string,
  email: string,
  password: string,
  name = "E2E Test Founder",
) {
  const res = await fetch(`${baseURL}/api/auth/sign-up/email`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Origin: baseURL },
    body: JSON.stringify({ email, password, name }),
  });
  if (!res.ok && res.status !== 422) {
    // 422 here is Better Auth's "user already exists" — fine for a rerun.
    throw new Error(`createTestAccount failed: ${res.status} ${await res.text()}`);
  }
}

export async function signIn(page: Page, email: string, password: string) {
  await page.goto("/fr/sign-in");
  await page.locator('input[type="email"]').first().fill(email);
  await page.locator('input[type="password"]').first().fill(password);
  await page.getByRole("button", { name: /se connecter/i }).click();
  await page.waitForURL(/\/dashboard/, { timeout: 15_000 });
}

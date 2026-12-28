import { expect, test, type Page } from "@playwright/test";

/**
 * Sprint AFF: from the project name to the WhatsApp voucher.
 *
 * Needs a development server (the API then returns the e-mail code, which it
 * never does in production) with DATABASE_URL and AFF_WHATSAPP_NUMBER set.
 */
test.use({
  // One address per run, so repeated runs do not hit the rate limit.
  extraHTTPHeaders: { "x-forwarded-for": `10.${Math.floor(Math.random() * 250)}.${Math.floor(Math.random() * 250)}.7` },
});

const uniqueEmail = () => `sprint-${Date.now()}-${Math.floor(Math.random() * 1e6)}@example.com`;

async function noOverflow(page: Page) {
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth),
  ).toBeLessThanOrEqual(1);
}

async function fillContact(page: Page, email: string) {
  await page.locator("#i-prenom").fill("Awa");
  await page.locator("#i-nom").fill("Koné");
  await page.locator("#i-tel").fill("07 00 00 00 00");
  await page.locator("#i-mail").fill(email);
  const [response] = await Promise.all([
    page.waitForResponse("**/api/sprint/registrations"),
    page.getByRole("button", { name: "Recevoir mon code" }).click(),
  ]);
  const body = (await response.json()) as { debugCode?: string };
  test.skip(!body.debugCode, "This server does not expose the e-mail code (production mode).");
  return body.debugCode!;
}

test("a visitor scores a project, validates an e-mail and gets a WhatsApp voucher", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  const email = uniqueEmail();

  await page.goto("/fr");
  await page.locator("#nom-projet").fill("Djassa");
  await page.locator("#f-depart button").click();
  for (let question = 0; question < 7; question += 1) {
    await page.locator(`[data-rep="${question % 3}"]`).click();
    await page.waitForTimeout(700);
  }
  await expect(page.getByRole("heading", { name: "Djassa part avec" })).toBeVisible();
  await page.getByRole("button", { name: "Rejoindre la Promo 01" }).last().click();

  // Nothing leaves the page while a field is empty, and each field says what is missing.
  await page.getByRole("button", { name: "Recevoir mon code" }).click();
  await expect(page.locator("#e-prenom")).toHaveText("Écris ton prénom.");
  await expect(page.locator("#e-tel")).not.toBeEmpty();

  const code = await fillContact(page, email);
  await expect(page.getByRole("heading", { name: "Entre ton code" })).toBeVisible();
  await page.locator("#i-code").fill(code === "000000" ? "111111" : "000000");
  await expect(page.locator("#e-code")).toContainText("ne correspond pas");
  await page.locator("#i-code").fill(code);

  await expect(page.getByRole("heading", { name: "Comment tu paies" })).toBeVisible();
  await expect(page.locator("[name=moyen]")).toHaveCount(3);
  await page.getByRole("button", { name: "Obtenir mon code de paiement" }).click();
  await expect(page.locator("#e-moyen")).toHaveText("Choisis ton moyen de paiement.");
  await page.getByText("Moov Money", { exact: true }).last().click();
  await page.locator("#i-engage").check();
  await page.getByRole("button", { name: "Obtenir mon code de paiement" }).click();

  const voucher = page.locator("#billet b");
  await expect(voucher).toHaveText(/^AFF-01-[2-9A-HJKMNP-Z]{6}$/);
  const link = await page.getByRole("link", { name: "Envoyer mon code sur WhatsApp" }).getAttribute("href");
  const message = new URL(link!).searchParams.get("text")!;
  expect(message).toContain(await voucher.innerText());
  expect(message).toContain("Moov Money");
  await noOverflow(page);

  // The registration survives a reload, and the same voucher comes back.
  const before = await voucher.innerText();
  await page.reload();
  await page.locator("[data-cta-score]").first().click();
  await expect(voucher).toHaveText(before);
  expect(errors).toEqual([]);
});

test("the old site is gone: every former address leads to the new home page", async ({ page }) => {
  for (const path of ["/en", "/fr/sprint", "/fr/about", "/en/score", "/fr/resources", "/fr/join", "/fr/newsletter/confirm"]) {
    await page.goto(path);
    expect(new URL(page.url()).pathname, path).toBe("/fr");
  }
  await page.goto("/fr/mentor/book/AFF_DIAGNOSTIC");
  await expect(page).toHaveURL(/\/fr#prix$/);
  await expect(page.locator("#prix h2")).toBeInViewport();
});

test("sign-in, legal pages and 404 share the look of the home page", async ({ page }) => {
  for (const path of ["/fr/sign-in", "/fr/forgot-password", "/fr/terms", "/fr/privacy", "/fr/cookies", "/en/terms", "/fr/nimporte"]) {
    const response = await page.goto(path);
    expect(response?.status(), path).toBe(path.endsWith("nimporte") ? 404 : 200);
    await expect(page.locator(".site .barre")).toHaveCSS("background-color", "rgb(211, 239, 221)");
    await expect(page.locator(".site h1").first()).toHaveCSS("font-family", /^Lexend/);
    expect(await page.locator("body").innerText(), path).not.toMatch(/Decision Room|Expert Pack|Pitch Live|Newsletter AFF|\u2014/);
    await noOverflow(page);
  }
  await expect(page).toHaveURL(/nimporte$/);
  await page.goto("/en/privacy");
  await expect(page).toHaveURL(/\/fr\/privacy$/);
  await expect(page.locator(".encart").first()).toContainText("Wakama Edge Ventures Inc.");
  await page.goto("/fr/terms");
  await page.locator(".pied .logo").click();
  await expect(page.locator("#nom-projet")).toBeVisible();
});

test("the page only offers Wave, Orange Money and Moov Money, and never shows a deposit number", async ({ page }) => {
  await page.goto("/fr");
  const text = await page.locator("body").innerText();
  expect(text).not.toMatch(/MTN|carte bancaire|maquette|\u2014/i);
  const sources = await Promise.all(
    ["/sprint/app.js", "/sprint/scene.js", "/fr"].map(async (path) => (await page.request.get(path)).text()),
  );
  for (const source of sources) expect(source).not.toMatch(/\+?225[\s.]*0[157][\s.]*\d{2}[\s.]*[1-9]/);
  await noOverflow(page);
});

test("the long pages are readable by visitors and by search engines", async ({ page }) => {
  test.slow();
  const paths = [...new Set(
    [...(await (await page.request.get("/sitemap.xml")).text()).matchAll(/<loc>([^<]+)<\/loc>/g)]
      .map(([, url]) => new URL(url).pathname),
  )];
  expect(paths.length).toBeGreaterThanOrEqual(11);
  for (const path of paths) {
    const response = await page.goto(path);
    expect(response?.status(), path).toBe(200);
    await expect(page.locator("h1"), path).toHaveCount(1);
    expect(new URL((await page.locator("link[rel=canonical]").getAttribute("href"))!).pathname, path).toBe(path);
    const data = JSON.parse(await page.locator('script[type="application/ld+json"]').first().innerText());
    expect(data["@graph"].length, path).toBeGreaterThan(2);
    expect(await page.locator("img:not([alt])").count(), path).toBe(0);
    await noOverflow(page);
    for (const href of await page.locator('a[href^="/"]').evaluateAll((links) => [...new Set(links.map((link) => link.getAttribute("href")!.split("#")[0]))])) {
      expect((await page.request.get(href)).status(), `${path} -> ${href}`).toBe(200);
    }
  }
  await page.goto("/en/guides");
  await expect(page).toHaveURL(/\/fr\/guides$/);
  expect((await page.goto("/fr/guides/nimporte"))?.status()).toBe(404);
});

test("a founder plays the investor questions and sends a request for a startup", async ({ page }) => {
  await page.goto("/fr/startups");
  for (const yes of [true, true, true, false, false, true]) {
    await page.locator(".jeu .choix button").nth(yes ? 0 : 1).click();
  }
  await expect(page.locator(".reponse")).toContainText("4 réponses sur 6");
  await expect(page.locator(".reponse")).toContainText("la propriété de ta marque");

  await page.locator(".programme .cta").click();
  await expect(page.locator('.offres input[value="programme"]')).toBeChecked();
  const send = page.getByRole("button", { name: "Envoyer ma demande" });
  await send.click();
  await expect(page.locator("#aide-name")).toBeVisible();
  await expect(page.locator("#d-name")).toBeFocused();

  await page.locator("#d-name").fill("Awa Koné");
  await page.locator("#d-email").fill(`awa.${Date.now()}@example.com`);
  await page.locator("#d-startup").fill("Des chambres froides solaires pour les marchés");
  await page.getByLabel("10 à 100 clients").check();
  await send.click();
  await expect(page.getByRole("heading", { name: "Ta demande est bien arrivée" })).toBeVisible();
  await noOverflow(page);
});

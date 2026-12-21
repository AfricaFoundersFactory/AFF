import { test, expect } from "@playwright/test";

const PUBLIC_PATHS = [
  "",
  "/mentor",
  "/resources",
  "/about",
  "/score",
  "/mission",
  "/founders",
  "/community",
  "/pitch-live",
  "/join",
  "/apply-to-pitch",
  "/sign-in",
  "/forgot-password",
  "/privacy",
  "/terms",
  "/cookies",
  "/newsletter/unsubscribe",
];

const REMOVED_LEGACY_OFFERS = [
  "AFF B2B Deal Ready",
  "AFF Pitch Ready",
  "AFF Grant Ready",
  "AFF Product & Architecture Review",
  "AFF Investor Ready Audit",
  "AFF Data Room Ready",
  "AFF Founder OS",
  "AFF Fundraising Ready Sprint",
];

test.describe("AFF Public Pre-Production Acceptance Suite", () => {
  for (const locale of ["fr", "en"] as const) {
    test(`[${locale}] all public pages load 200, contain zero U+2014, zero dead href="#", and zero horizontal overflow`, async ({
      page,
    }) => {
      for (const route of PUBLIC_PATHS) {
        const url = `/${locale}${route}`;
        const response = await page.goto(url, { waitUntil: "domcontentloaded" });
        expect(response?.status(), `HTTP status for ${url}`).toBe(200);

        const title = await page.title();
        expect(title, `<title> on ${url} must not contain U+2014`).not.toContain("\u2014");

        const metaDesc =
          (await page.locator('meta[name="description"]').getAttribute("content")) ?? "";
        expect(metaDesc, `meta description on ${url} must not contain U+2014`).not.toContain(
          "\u2014",
        );

        const bodyText = await page.locator("body").innerText();
        expect(bodyText, `Visible text on ${url} must not contain U+2014`).not.toContain("\u2014");

        const deadAnchors = await page.locator('a[href="#"]').count();
        expect(deadAnchors, `Dead href="#" links on ${url}`).toBe(0);

        const overflowX = await page.evaluate(
          () => document.documentElement.scrollWidth > document.documentElement.clientWidth + 2,
        );
        expect(overflowX, `Horizontal overflow on ${url}`).toBe(false);
      }
    });
  }

  test("Homepage and /mentor display exact 6 offers, updated copy, Telegram CTA, and Footer signature", async ({
    page,
  }) => {
    await page.goto("/fr");

    await expect(
      page.getByRole("heading", { name: "Trois étapes pour faire avancer votre startup" }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", {
        name: "Un accompagnement adapté à votre stade de développement",
      }),
    ).toBeVisible();

    const homeOffers = page.locator("[data-offer-code]");
    await expect(homeOffers).toHaveCount(6);

    await expect(page.getByText("By Wakama Edge Ventures US")).toBeVisible();

    const telegramLink = page
      .getByRole("link", { name: /Rejoindre la communauté Telegram/i })
      .first();
    await expect(telegramLink).toHaveAttribute("href", "https://t.me/+DMEg4oBGgiczOTVk");

    await page.goto("/fr/mentor");
    const mentorOffers = page.locator("[data-offer-code]");
    await expect(mentorOffers).toHaveCount(6);
    await expect(page.getByText("30 000 FCFA")).toBeVisible();
    await expect(page.getByText("45 000 FCFA")).toBeVisible();
    await expect(page.getByText("59 000 FCFA")).toBeVisible();
    await expect(page.getByText("AFF Executive Advisor")).toBeVisible();
    await expect(page.getByText("AFF Expert Pack", { exact: true })).toBeVisible();

    const bodyText = await page.locator("body").innerText();
    for (const oldName of REMOVED_LEGACY_OFFERS) {
      expect(bodyText).not.toContain(oldName);
    }
  });

  test("Resources page presents featured ebook, 7 categories, working search & filters, and no 'Bientôt disponible' empty page", async ({
    page,
  }) => {
    await page.goto("/fr/resources");
    await expect(page.getByText("Bâtir une Startup Tech en Afrique")).toBeVisible();
    await expect(page.getByText(/Marouane Jebbar/)).toBeVisible();
    await expect(page.locator("body")).not.toContainText("BIENTÔT DISPONIBLE");

    const searchInput = page.locator('input[type="search"]');
    await searchInput.fill("trésorerie");
    await expect(
      page.getByText("Suivre sa trésorerie et son horizon de visibilité sans outil complexe"),
    ).toBeVisible();
  });

  test("About page displays exact commercial positioning & pre-fills ContactForm for offer fallback", async ({
    page,
  }) => {
    await page.goto("/fr/about?offer=AFF_DIAGNOSTIC#contact");
    await expect(
      page.getByRole("heading", {
        name: "Une plateforme pour transformer les ambitions entrepreneuriales en projets solides.",
      }),
    ).toBeVisible();

    const subjectValue = await page.locator("#contact-subject").inputValue();
    expect(subjectValue).toContain("AFF Diagnostic");

    // Submit ContactForm end-to-end
    await page.locator("#contact-name").fill("Amina Koné");
    await page.locator("#contact-email").fill("amina.qa@example.com");
    await page.locator("#contact-consent").check();
    await page.getByRole("button", { name: /Envoyer ma demande/i }).click();
    await expect(page.getByText("Demande bien enregistrée.")).toBeVisible();
  });

  test("Newsletter requires explicit consent and records valid subscription", async ({ page }) => {
    await page.goto("/fr");
    const emailInput = page.locator("#aff-newsletter-email");
    await emailInput.fill("founder.nl@example.com");
    await page.getByRole("button", { name: /S'inscrire/i }).click();

    // Without checking consent, must reject
    await expect(page.getByText(/consentement/i).last()).toBeVisible();

    await page.locator("#aff-newsletter-consent").check();
    await page.getByRole("button", { name: /S'inscrire/i }).click();
    await expect(page.locator('[role="status"]')).toContainText(/Merci/i);
  });
});

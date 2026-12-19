import { defineConfig, devices } from "@playwright/test";

/**
 * Real E2E suite (mission §30/§4 gate). Requires a real Postgres instance
 * (DATABASE_URL set, `pnpm db:migrate` applied) and a running dev/prod
 * server — see e2e/README.md. Not run as part of `pnpm test` / CI's
 * default gate, which has no Postgres service in this phase; run
 * explicitly with `pnpm test:e2e` once a database is available.
 */
export default defineConfig({
  testDir: "./e2e",
  timeout: 30_000,
  fullyParallel: false,
  retries: 0,
  reporter: "list",
  use: {
    baseURL: process.env.E2E_BASE_URL ?? "http://localhost:3000",
    trace: "off",
    // This project pins its own @playwright/test version, separate from the
    // environment's pre-installed Playwright/Chromium — point at the
    // pre-installed binary rather than trying to download a mismatched one.
    launchOptions: { executablePath: "/opt/pw-browsers/chromium" },
  },
  projects: [
    {
      name: "desktop-chrome",
      use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } },
    },
    {
      // Only Chromium is available in this environment — emulate the iPhone
      // 13 viewport/UA on Chromium rather than requesting WebKit (which
      // devices["iPhone 13"] would otherwise pull in).
      name: "mobile",
      use: {
        ...devices["Desktop Chrome"],
        viewport: { width: 390, height: 844 },
        userAgent:
          "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1",
        hasTouch: true,
        isMobile: true,
      },
    },
  ],
});

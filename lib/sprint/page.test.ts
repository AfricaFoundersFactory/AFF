import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { MENTOR_PACKS } from "@/lib/mentor/catalog";
import { SPRINT_COHORT, SPRINT_PAYMENT_METHODS } from "./config";
import { SPRINT_COUNTRIES } from "./contact";

/**
 * The Sprint page is static HTML and JavaScript (public/sprint), so nothing
 * links it to lib/sprint at build time. These checks do.
 */
const read = (file: string) => readFileSync(join(process.cwd(), "public/sprint", file), "utf8").replaceAll("\u00a0", " ");
const html = read("index.html");
const app = read("app.js");
const grouped = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, " ");

describe("Sprint page stays in line with the server rules", () => {
  it("shows the price, dates and places of the cohort on sale", () => {
    expect(html).toContain(`${grouped(SPRINT_COHORT.priceXof)} F`);
    expect(app).toContain(`prix:${SPRINT_COHORT.priceXof}`);
    expect(app).toContain(`places:${SPRINT_COHORT.places}`);
    expect(html).toContain(SPRINT_COHORT.name);
    expect(app).toContain(SPRINT_COHORT.nextCohortStart);
  });

  it("offers exactly the payment methods the server accepts", () => {
    const listed = [...app.matchAll(/\['(\w+)','([^']+)'\]/g)].filter(([, code]) => code in SPRINT_PAYMENT_METHODS);
    expect(Object.fromEntries(listed.map(([, code, label]) => [code, label]))).toEqual(SPRINT_PAYMENT_METHODS);
    expect(`${html}${app}`).not.toMatch(/MTN|carte bancaire|CinetPay|Stripe/i);
  });

  it("lists the countries the phone check knows, with the same dial codes", () => {
    for (const [code, rule] of Object.entries(SPRINT_COUNTRIES)) {
      expect(app, code).toMatch(new RegExp(`\\['${code}','[^']+','\\+${rule.dial}'`));
    }
  });

  it("quotes the individual sessions at the catalogue price", () => {
    expect(html).toContain(`${grouped(MENTOR_PACKS.DECISION_ROOM.priceXof!)} F`);
    expect(html).toContain(`${grouped(MENTOR_PACKS.AFF_DIAGNOSTIC.priceXof!)} F`);
  });

  it("never publishes a deposit number, a mock-up notice or an em dash", () => {
    for (const source of [html, app, read("scene.js")]) {
      expect(source).not.toMatch(/\+?225[\s.]*0[157](?:[\s.]*\d{2}){4}(?<!00)/);
      expect(source).not.toMatch(/maquette/i);
      expect(source).not.toContain("\u2014");
    }
  });
});

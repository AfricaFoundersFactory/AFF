import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import sitemap from "@/app/sitemap";
import { GET as llms } from "@/app/llms.txt/route";
import { sprintEmailCodeTemplate, sprintQuoteTemplate } from "@/lib/email/sprint-templates";
import { formatXof, SPRINT_COHORT, VOUCHER_TTL_HOURS } from "@/lib/sprint/config";
import { foundersShare } from "@/components/site/Dilution";
import { parseStartupRequest } from "@/lib/startups/request";
import { COMPANY, COMPANY_ADDRESS } from "./company";
import { EXPERT_DRAWINGS } from "@/components/site/startup-drawings";
import { EXPERTS, STARTUP_OFFERS, STARTUP_QUESTIONS, STARTUPS, STARTUPS_PATH, STEPS } from "./startups";
import { GUIDES, guidePath, SPRINT_GUIDES, STARTUP_GUIDES } from "./guides";
import { MEASURE_KEY, measurementId, measureScript } from "./measure";
import { readQuestions, readStructuredData, stampVersion } from "./home-html";
import { COOKIES, LEGAL_PAGES, legalPath, PRIVACY, TERMS, type LegalPage } from "./legal";
import { FIGURES, FOUNDER, FOUNDER_QUESTIONS, PARTNERS, PATH, PHOTOS, PRESS, ROLES } from "./marouane";
import { PROGRAMMES } from "./programmes";
import { articleGraph, founderGraph, homeGraph, legalGraph, SITE_URL, startupsGraph, toScript } from "./structured-data";
import type { Article, Block } from "./types";
import { plain, typo } from "./typography";

const home = readFileSync(join(process.cwd(), "public/sprint/index.html"), "utf8");
const articles: Article[] = [...GUIDES, PROGRAMMES];
const published = new Set(sitemap().map((entry) => new URL(entry.url).pathname));

const texts = (block: Block): string[] => {
  if (typeof block === "string") return [block];
  if ("message" in block) return [block.message];
  if ("table" in block) return [block.table.caption, ...block.table.head, ...block.table.rows.flat()];
  if ("title" in block) return [block.title, block.note ?? "", ...(block.list ?? [])];
  return block.list;
};
const allText = (article: Article) => [
  article.heading,
  article.lead,
  article.summary,
  ...article.sections.flatMap((section) => [section.title, ...section.blocks.flatMap(texts)]),
  ...article.questions.flatMap(({ q, a }) => [q, a]),
];

const legalText = (page: LegalPage) =>
  [page.heading, page.lead, page.summary, ...page.sections.flatMap((section) => [section.title, ...section.blocks.flatMap(texts)])].join("\n");

describe("home page for search engines", () => {
  it("carries structured data that matches the page and the cohort on sale", () => {
    // Out of date? Run `pnpm site:home`.
    expect(readStructuredData(home)).toBe(toScript(homeGraph(readQuestions(home))));
    expect(stampVersion(home, (file) => readFileSync(join(process.cwd(), "public/sprint", file), "utf8"))).toBe(home);
    expect(readQuestions(home).length).toBeGreaterThanOrEqual(8);
    const course = homeGraph([])["@graph"].find((node) => node["@type"] === "Course") as {
      offers: { price: number; priceCurrency: string };
      hasCourseInstance: { startDate: string };
    };
    expect(course.offers).toMatchObject({ price: SPRINT_COHORT.priceXof, priceCurrency: "XOF" });
    expect(course.hasCourseInstance.startDate).toBe("2027-02-01");
  });

  it("can be read without JavaScript: press articles, questions and links to the long pages are in the HTML", () => {
    for (const { url } of PRESS) expect(home, url).toContain(`href="${url}"`);
    for (const path of ["/fr/guides", `/fr/${FOUNDER.slug}`, `/fr/${PROGRAMMES.slug}`, ...SPRINT_GUIDES.map(guidePath)]) {
      expect(home, path).toContain(`href="${path}"`);
      expect(published, path).toContain(path);
    }
    expect(home.indexOf("<noscript>")).toBeGreaterThan(home.indexOf("</main>"));
  });

  it("shows the same references for the coach as his own page", () => {
    const text = home.replace(/<[^>]+>/g, "").replaceAll("\u00a0", " ").replaceAll("&nbsp;", " ");
    for (const { value, text: caption } of FIGURES) expect(text).toContain(`${value}${plain(caption)}`);
    for (const partner of PARTNERS) expect(text).toContain(`${partner.title}${plain(partner.text)}`);
    for (const { role, what } of ROLES.filter((item) => item.name === "CI Drone" || item.name === "AARDA")) {
      expect(text).toContain(`${role}${what}`);
    }
  });

  it("never brings back the first drone, nor claims he worked with Airbus (owner decisions)", () => {
    const everything = [home, JSON.stringify([FOUNDER, FIGURES, PARTNERS, PATH, ROLES, FOUNDER_QUESTIONS]), JSON.stringify(articles)];
    for (const source of everything) {
      expect(source).not.toMatch(/(1er|premier) drone/i);
      expect(source).not.toMatch(/travaillé avec (Airbus|le PNUD|la Solana)/i);
    }
  });

  it("fits in a search result and says where and what", () => {
    const title = home.match(/<title>(.*?)<\/title>/)![1];
    const description = home.match(/<meta name="description" content="(.*?)"/)![1];
    expect(title.length).toBeLessThanOrEqual(62);
    expect(title).toMatch(/Côte d'Ivoire/);
    expect(description.length).toBeLessThanOrEqual(155);
  });
});

describe("long pages", () => {
  it("have titles and descriptions that fit in a search result, all different", () => {
    const pages = [...articles, FOUNDER, STARTUPS, ...LEGAL_PAGES];
    for (const page of pages) {
      expect(`${page.seoTitle} | AFF`.length, page.slug).toBeLessThanOrEqual(65);
      expect(page.description.length, page.slug).toBeLessThanOrEqual(155);
    }
    expect(new Set(pages.map((page) => page.seoTitle)).size).toBe(pages.length);
    expect(new Set(pages.map((page) => page.description)).size).toBe(pages.length);
  });

  it("only link to pages that exist", () => {
    for (const article of articles) {
      for (const [, href] of allText(article).join("\n").matchAll(/\]\(([^)]+)\)/g)) {
        if (href.startsWith("/")) expect(published, `${article.slug} -> ${href}`).toContain(href.split("#")[0]);
        else expect(href, article.slug).toMatch(/^(https|mailto):/);
      }
    }
  });

  it("have unique anchors and questions", () => {
    for (const article of articles) {
      const ids = [...article.sections.map((section) => section.id), "questions", "sources"];
      expect(new Set(ids).size, article.slug).toBe(ids.length);
      for (const { q } of article.questions) expect(q, article.slug).toMatch(/[.?]$/);
    }
  });

  it("mark every made-up figure as an example, and keep its arithmetic right", () => {
    const tables = GUIDES.flatMap((guide) => guide.sections.flatMap((section) => section.blocks)).flatMap((block) =>
      typeof block === "object" && "table" in block ? [block.table] : [],
    );
    const costs = tables.find((table) => table.caption.includes("par client et par mois"))!;
    const amounts = costs.rows.map((row) => Number(row[1].replace(/\D/g, "")));
    expect(costs.example).toBe(true);
    expect(amounts.slice(0, -1).reduce((sum, value) => sum + value, 0)).toBe(amounts.at(-1));
    expect(12 * 12_000 - 12 * amounts.at(-1)!).toBe(102_000);
  });

  it("name their sources when they talk about other organisations", () => {
    const cited = new Set(PROGRAMMES.sources!.map((source) => source.url));
    for (const [, href] of allText(PROGRAMMES).join("\n").matchAll(/\]\((https:[^)]+)\)/g)) expect(cited).toContain(href);
  });

  it("use images that are in the repository", () => {
    for (const file of [...PHOTOS.map((photo) => photo.file), ...ROLES.map((role) => role.logo.file), ...PARTNERS.flatMap((partner) => partner.logos?.map((logo) => logo.file) ?? []), "logo-512.png", "icone-180.png", "partage.jpg"]) {
      expect(existsSync(join(process.cwd(), "public/sprint/img", file)), file).toBe(true);
    }
  });
});

describe("startup page", () => {
  it("is linked from the home page, without its prices there", () => {
    expect(home).toContain('<a href="/fr/startups">Startups</a>');
    expect(home).not.toMatch(/(?<!\d)(600|75)\D000/);
    expect(published).toContain(STARTUPS_PATH);
  });

  it("shows the same prices in the terms", () => {
    const terms = legalText(TERMS);
    for (const { priceXof } of Object.values(STARTUP_OFFERS)) {
      expect(terms).toContain(formatXof(priceXof).replace(/\s/g, " "));
    }
  });

  it("does not sell tools that are not coded yet", () => {
    const text = JSON.stringify([STARTUPS, STARTUP_OFFERS, STEPS, STARTUP_QUESTIONS]);
    expect(text).not.toMatch(/iDjor|lien suivi|espace startup|accès pour ton équipe/i);
  });

  it("names the coaches of the programme and draws every one of them", () => {
    expect(STARTUP_OFFERS.programme.items.join(" ")).toMatch(/finance internationale.*stratégie.*gestion des risques/);
    expect(EXPERT_DRAWINGS).toHaveLength(EXPERTS.length);
  });

  it("computes what the founders keep", () => {
    expect(foundersShare(60, 300)).toBe(83);
    expect(foundersShare(100, 100)).toBe(50);
  });
});

describe("startup request", () => {
  const good = { offer: "programme", name: "Awa Koné", email: " Awa@Example.com ", startup: "Des chambres froides solaires", customers: "some", whatsapp: "" };

  it("accepts a complete request and cleans it", () => {
    expect(parseStartupRequest(good)).toEqual({
      ok: true,
      request: { offer: "programme", name: "Awa Koné", email: "awa@example.com", whatsapp: null, startup: "Des chambres froides solaires", customers: "some" },
    });
  });

  it("names every field to correct", () => {
    expect(parseStartupRequest({ whatsapp: "abc" })).toEqual({ ok: false, fields: ["name", "email", "whatsapp", "startup", "customers"] });
    expect(parseStartupRequest({ ...good, name: "https://spam.example" })).toEqual({ ok: false, fields: ["name"] });
  });

  it("falls back to the diagnostic when the offer is unknown", () => {
    expect(parseStartupRequest({ ...good, offer: "toString" })).toMatchObject({ request: { offer: "diagnostic" } });
  });
});

describe("personal data, terms and cookies", () => {
  it("name the company behind AFF and leave nothing to fill in", () => {
    for (const page of LEGAL_PAGES) {
      const text = legalText(page);
      expect(text, page.slug).not.toMatch(/compléter|confirmer par|CI Drone|\[À|TODO/i);
      expect(new Set(page.sections.map((section) => section.id)).size, page.slug).toBe(page.sections.length);
      expect(published, page.slug).toContain(legalPath(page));
      for (const [, href] of text.matchAll(/\]\(([^)]+)\)/g)) {
        if (href.startsWith("/")) expect(published, href).toContain(href.split("#")[0]);
        else expect(href).toMatch(/^(https|mailto):/);
      }
    }
    for (const page of [PRIVACY, TERMS]) {
      for (const fact of [COMPANY.name, COMPANY.number, COMPANY_ADDRESS]) expect(legalText(page), page.slug).toContain(fact);
    }
    expect(home).toContain(`un produit de ${COMPANY.name}`);
  });

  it("say what Ivorian law requires at collection (loi n° 2013-450, article 28)", () => {
    expect(PRIVACY.sections.map((section) => section.id)).toEqual(
      expect.arrayContaining(["responsable", "donnees", "base", "destinataires", "transferts", "droits"]),
    );
    expect(legalText(PRIVACY)).toMatch(/Tu peux refuser de les donner/);
  });

  it("list the cookies and storage keys the code really uses", () => {
    const text = legalText(COOKIES);
    const server = readFileSync(join(process.cwd(), "lib/sprint/http.ts"), "utf8");
    const browser = readFileSync(join(process.cwd(), "public/sprint/app.js"), "utf8");
    expect(text).toContain(server.match(/const COOKIE = "(.+?)"/)![1]);
    expect(server).toContain("60 * 60 * 24 * 60");
    const keys = [...browser.matchAll(/const CLE\w*='([^']+)'/g)].map(([, key]) => key);
    expect(keys.length).toBe(2);
    for (const key of keys) expect(text).toContain(key);
  });

  it("repeat the price and the rules of the cohort on sale, and the home page's promise on repeats", () => {
    const text = legalText(TERMS);
    expect(text).toContain("50 000 F CFA");
    expect(text).toContain(`${SPRINT_COHORT.places} participants au maximum`);
    expect(text).toContain(`Moins de ${SPRINT_COHORT.minimum} inscrits`);
    expect(text).toContain(`${VOUCHER_TTL_HOURS} heures`);
    const page = home.replaceAll("&nbsp;", " ").replaceAll("\u00a0", " ");
    for (const promise of ["20 000 F", "promo suivante sans payer"]) {
      expect(page).toContain(promise);
      expect(text).toContain(promise);
    }
  });

  it("match the issuer of the quote and the signature of the e-mails", () => {
    const quote = sprintQuoteTemplate({
      firstName: "Awa",
      lastName: "Koné",
      phone: "+2250000000000",
      email: "awa@example.com",
      voucherCode: "AFF-01-TEST00",
      amountXof: SPRINT_COHORT.priceXof,
      methodLabel: "Wave",
      issuedAt: new Date("2026-12-27T12:00:00Z"),
      deadline: "mardi 29 décembre à 12 h 00 (GMT)",
      whatsappUrl: null,
    });
    for (const text of [quote.text, quote.html]) {
      expect(text).toContain(COMPANY.name);
      expect(text).toContain(COMPANY.number);
      expect(text).not.toContain("CI Drone");
    }
    expect(sprintEmailCodeTemplate({ firstName: "Awa", code: "123456" }).text).toContain(COMPANY.name);
  });

  it("never carry the tax number of the company: this repository is public", () => {
    for (const file of ["lib/site/company.ts", "lib/site/legal.ts", "public/sprint/index.html", "messages/fr.json", "messages/en.json"]) {
      expect(readFileSync(join(process.cwd(), file), "utf8"), file).not.toMatch(/\b\d{2}-\d{7}\b/);
    }
  });
});

describe("phone menu", () => {
  it("offers the same links on the home page and on inner pages", () => {
    const panel = home.slice(home.indexOf('class="panneau"'), home.indexOf("</details>", home.indexOf('class="panneau"')));
    const shell = readFileSync(join(process.cwd(), "components/site/SiteShell.tsx"), "utf8");
    const inner = shell.slice(shell.indexOf("<MobileMenu"), shell.indexOf("</MobileMenu>"));
    const pages = [...panel.matchAll(/href="(\/fr\/[^"]+)"/g)].map(([, href]) => href);
    expect(pages.length).toBe(5);
    for (const href of pages) expect(inner).toContain(href === "/fr/sign-in" ? "/sign-in" : `href="${href}"`);
    for (const [, id] of panel.matchAll(/href="#(\w+)"/g)) {
      expect(inner).toContain(`"${id}"`);
      expect(home).toContain(`id="${id}"`);
    }
  });
});

describe("audience measurement", () => {
  it("stays off without a valid identifier", () => {
    for (const value of [undefined, "", "UA-1234-1", "G-", 'G-A";alert(1)//']) expect(measurementId(value ?? "")).toBeNull();
    expect(measurementId(" g-ab12cd34ef ")).toBe("G-AB12CD34EF");
    expect(measureScript(null)).not.toContain("google");
  });

  it("is a valid script, listed on the cookies page, present on every public page", () => {
    expect(() => new Function(measureScript("G-AB12CD34EF"))).not.toThrow();
    const cookies = legalText(COOKIES);
    for (const name of [MEASURE_KEY, "_ga", "13 mois"]) expect(cookies).toContain(name);
    expect(legalText(PRIVACY)).toContain("Google Analytics");
    expect(home).toContain('src="/mesure.js"');
    expect(readFileSync(join(process.cwd(), "components/site/SiteShell.tsx"), "utf8")).toContain('src="/mesure.js"');
  });
});

describe("startup guides", () => {
  it("are linked from the startup page only, and give their sources", () => {
    for (const guide of STARTUP_GUIDES) {
      expect(guide.week).toBeUndefined();
      expect(home).not.toContain(guidePath(guide));
      expect(guide.sources?.length).toBeGreaterThanOrEqual(3);
    }
  });

  it("keep the arithmetic of the dilution example right", () => {
    const table = STARTUP_GUIDES.flatMap((guide) => guide.sections.flatMap((section) => section.blocks))
      .flatMap((block) => (typeof block === "object" && "table" in block ? [block.table] : []))
      .find((item) => item.example)!;
    for (const [before, after, investor, founders] of table.rows.map((row) => row.map((cell) => Number(cell.replace(/\D/g, ""))))) {
      expect(before + 60).toBe(after);
      expect((60 / after) * 100).toBe(investor);
      expect(investor + founders).toBe(100);
    }
  });
});

describe("structured data", () => {
  it("only points to nodes that are on the same page", () => {
    const graphs = [
      homeGraph(readQuestions(home)),
      founderGraph(FOUNDER_QUESTIONS, []),
      ...articles.map((article) => articleGraph(article, `/fr/${article.slug}`, [])),
      ...LEGAL_PAGES.map((page) => legalGraph(page, legalPath(page), [])),
      startupsGraph([]),
    ];
    for (const graph of graphs) {
      const text = JSON.stringify(graph);
      const defined = new Set(graph["@graph"].map((node) => node["@id"]).filter(Boolean));
      const founderId = `${SITE_URL}/fr/${FOUNDER.slug}#personne`;
      for (const [, id] of text.matchAll(/\{"@id":"([^"]+)"\}/g)) {
        // An article names the organisation's founder by reference: his node lives on his own page.
        if (id !== founderId) expect(defined).toContain(id);
      }
      expect(toScript(graph)).not.toContain("<");
    }
  });
});

describe("plain-text files and typography", () => {
  it("summarises the offer for AI assistants with the current price and dates", async () => {
    const text = await llms().text();
    expect(text).toContain("50 000 F CFA");
    expect(text).toContain(SPRINT_COHORT.dates);
    for (const guide of GUIDES) expect(text).toContain(`${SITE_URL}${guidePath(guide)}`);
  });

  it("adds French spacing and removes inline marks", () => {
    expect(typo("Tu paies 50 000 F ? « Oui »")).toBe("Tu paies 50\u00a0000\u00a0F\u00a0? «\u00a0Oui\u00a0»");
    expect(plain("**[AFF](/fr)**, [guide](/fr/guides)")).toBe("AFF, guide");
  });

  it("dates every page in the sitemap", () => {
    for (const entry of sitemap()) expect(String(entry.lastModified), entry.url).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});

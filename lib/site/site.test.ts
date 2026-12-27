import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import sitemap from "@/app/sitemap";
import { GET as llms } from "@/app/llms.txt/route";
import { SPRINT_COHORT } from "@/lib/sprint/config";
import { GUIDES, guidePath } from "./guides";
import { readQuestions, readStructuredData, stampVersion } from "./home-html";
import { FIGURES, FOUNDER, FOUNDER_QUESTIONS, PARTNERS, PATH, PHOTOS, PRESS, ROLES } from "./marouane";
import { PROGRAMMES } from "./programmes";
import { articleGraph, founderGraph, homeGraph, SITE_URL, toScript } from "./structured-data";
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
    for (const path of ["/fr/guides", `/fr/${FOUNDER.slug}`, `/fr/${PROGRAMMES.slug}`, ...GUIDES.map(guidePath)]) {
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
    const pages = [...articles, FOUNDER];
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

describe("structured data", () => {
  it("only points to nodes that are on the same page", () => {
    const graphs = [
      homeGraph(readQuestions(home)),
      founderGraph(FOUNDER_QUESTIONS, []),
      ...articles.map((article) => articleGraph(article, `/fr/${article.slug}`, [])),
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

import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { readQuestions, stampVersion, writeStructuredData } from "../lib/site/home-html";
import { homeGraph, toScript } from "../lib/site/structured-data";

/**
 * Finishes public/sprint/index.html after a change to the page, its styles, its
 * scripts, the cohort or the price: structured data for search engines, and the
 * version mark that makes browsers fetch the new files.
 *   pnpm site:home
 */
const folder = join(process.cwd(), "public/sprint");
const html = readFileSync(join(folder, "index.html"), "utf8");
const done = stampVersion(writeStructuredData(html, toScript(homeGraph(readQuestions(html)))), (file) =>
  readFileSync(join(folder, file), "utf8"),
);
writeFileSync(join(folder, "index.html"), done);
console.log(done === html ? "Home page already up to date." : "Home page updated.");

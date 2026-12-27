import { createHash } from "node:crypto";
import type { Question } from "./types";

/** Reads the questions a visitor sees in public/sprint/index.html. */
export function readQuestions(html: string): Question[] {
  const text = (value: string) => value.replace(/<[^>]+>/g, "").replaceAll("\u00a0", " ").replaceAll("&nbsp;", " ").trim();
  return [...html.matchAll(/<details[^>]*><summary>(.*?)<\/summary><p>(.*?)<\/p><\/details>/g)].map(([, q, a]) => ({
    q: text(q),
    a: text(a),
  }));
}

const BLOCK = /<script type="application\/ld\+json" id="donnees">[\s\S]*?<\/script>\n?/;

export const readStructuredData = (html: string) => html.match(BLOCK)?.[0].replace(/^[^>]*>|<\/script>\n?$/g, "") ?? null;

export function writeStructuredData(html: string, json: string): string {
  const block = `<script type="application/ld+json" id="donnees">${json}</script>\n`;
  return BLOCK.test(html) ? html.replace(BLOCK, () => block) : html.replace("</head>", () => `${block}</head>`);
}

/**
 * The page's own files are cached for a week (next.config.ts), so their address
 * must change with their content: ?v= is a short fingerprint of the three files.
 */
export function stampVersion(html: string, read: (file: string) => string): string {
  const version = createHash("sha256")
    .update(["style.css", "scene.js", "app.js"].map(read).join("\n"))
    .digest("hex")
    .slice(0, 8);
  return html.replace(/(\/sprint\/(?:style\.css|scene\.js|app\.js))\?v=\w+/g, `$1?v=${version}`);
}

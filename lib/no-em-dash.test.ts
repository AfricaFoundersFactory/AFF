import { describe, expect, it } from "vitest";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const ROOT = process.cwd();

const GUARDED_PATHS = [
  "messages/fr.json",
  "messages/en.json",
  "app/[locale]/layout.tsx",
  "app/[locale]/not-found.tsx",
  "app/not-found.tsx",
  "app/[locale]/(public)",
  "app/[locale]/admin/sprint",
  "app/api",
  "components/admin",
  "components/auth",
  "components/community",
  "components/forms",
  "components/home",
  "components/layout",
  "components/mentor",
  "components/pitch",
  "components/resources",
  "components/scoring",
  "components/ui",
  "lib/mentor",
  "lib/resources/public-library.ts",
  "lib/email/templates.ts",
  "lib/email/sprint-templates.ts",
  "lib/sprint",
  "lib/actions/contact.ts",
  "lib/actions/newsletter.ts",
  "lib/actions/sprint-admin.ts",
];

const FORBIDDEN_PATTERNS = [
  { label: "U+2014 (—)", regex: /\u2014/ },
  { label: "escaped \\u2014", regex: /\\u2014/i },
  { label: "&mdash; entity", regex: /&mdash;/i },
  { label: "&#8212; entity", regex: /&#8212;/ },
  { label: "&#x2014; entity", regex: /&#x2014;/i },
];

function collectFiles(targetPath: string): string[] {
  const full = join(ROOT, targetPath);
  const st = statSync(full);
  if (st.isFile()) return [full];

  const results: string[] = [];
  for (const entry of readdirSync(full)) {
    const child = join(full, entry);
    const cst = statSync(child);
    if (cst.isDirectory()) {
      results.push(...collectFiles(relative(ROOT, child)));
    } else if (
      (child.endsWith(".ts") || child.endsWith(".tsx") || child.endsWith(".json")) &&
      !child.endsWith(".test.ts")
    ) {
      results.push(child);
    }
  }
  return results;
}

function stripTsComments(source: string): string {
  // Remove block comments /* ... */ and line comments // ... (when not preceded by : as in https://)
  const withoutBlocks = source.replace(/\/\*[\s\S]*?\*\//g, "");
  return withoutBlocks
    .split("\n")
    .map((line) => {
      const trimmed = line.trimStart();
      if (trimmed.startsWith("//")) return "";
      return line.replace(/(^|\s)\/\/.*$/, "$1");
    })
    .join("\n");
}

describe("Typography guard: zero U+2014 em-dash characters in displayed site content", () => {
  it("forbids U+2014 and HTML em-dash entities across FR/EN translations, public routes, components, and email templates", () => {
    const violations: string[] = [];

    for (const relTarget of GUARDED_PATHS) {
      for (const filePath of collectFiles(relTarget)) {
        const rel = relative(ROOT, filePath);
        const raw = readFileSync(filePath, "utf8");
        const content = filePath.endsWith(".json") ? raw : stripTsComments(raw);

        const lines = content.split("\n");
        lines.forEach((line, index) => {
          for (const pat of FORBIDDEN_PATTERNS) {
            if (pat.regex.test(line)) {
              violations.push(`${rel}:${index + 1} [${pat.label}] -> ${line.trim().slice(0, 120)}`);
            }
          }
        });
      }
    }

    expect(
      violations,
      `Found forbidden U+2014 em-dash characters:\n${violations.join("\n")}`,
    ).toEqual([]);
  });
});

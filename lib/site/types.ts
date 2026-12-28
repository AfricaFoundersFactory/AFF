/**
 * Content of the long-read public pages (guides, programme comparison,
 * founder page). French only, like the rest of the public site.
 *
 * Text accepts two inline marks: **bold** and [label](address).
 * Non-breaking spaces are added at render time by lib/site/typography.ts.
 */
export type Table = {
  caption: string;
  head: string[];
  rows: string[][];
  /** Set when the figures are made up to explain a method. Shown to the reader. */
  example?: boolean;
};

export type Block =
  | string
  | { list: string[]; ordered?: boolean }
  | { title: string; note?: string; list?: string[] }
  | { message: string }
  | { table: Table };

export type Section = { id: string; title: string; blocks: Block[] };

export type Question = { q: string; a: string };

export type Source = { label: string; url: string };

export type Article = {
  slug: string;
  /** Heading of the page. */
  heading: string;
  /** Title in search results, 60 characters at most, without the site name. */
  seoTitle: string;
  /** Description in search results, 155 characters at most. */
  description: string;
  lead: string;
  /** The whole answer in a few sentences, for readers in a hurry and for search engines. */
  summary: string;
  published: string;
  updated: string;
  sections: Section[];
  questions: Question[];
  sources?: Source[];
};

export type Guide = Article & {
  /** Week of the Sprint the guide belongs to. None: written for startups that prepare a round. */
  week?: 1 | 2 | 3 | 4;
  /** Drawing of the card, in components/site/drawings.ts. */
  scene: 1 | 2 | 3 | 4 | 5 | 6;
  /** Short label for cards and links. */
  label: string;
};

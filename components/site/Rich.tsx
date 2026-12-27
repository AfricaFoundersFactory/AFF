import { Fragment, type ReactNode } from "react";
import { typo } from "@/lib/site/typography";

const LINK = /\[([^\]]+)\]\(([^)]+)\)/g;

function withLinks(text: string): ReactNode[] {
  const parts: ReactNode[] = [];
  let last = 0;
  for (const match of text.matchAll(LINK)) {
    if (match.index > last) parts.push(typo(text.slice(last, match.index)));
    const [, label, href] = match;
    parts.push(
      href.startsWith("http") ? (
        <a key={match.index} href={href} target="_blank" rel="noopener">
          {typo(label)}
        </a>
      ) : (
        <a key={match.index} href={href}>
          {typo(label)}
        </a>
      ),
    );
    last = match.index + match[0].length;
  }
  if (last < text.length) parts.push(typo(text.slice(last)));
  return parts;
}

/** Renders the two inline marks of lib/site/types.ts, with French spacing. */
export function Rich({ text }: { text: string }) {
  return text
    .split(/\*\*(.+?)\*\*/g)
    .map((part, index) =>
      index % 2 ? <strong key={index}>{withLinks(part)}</strong> : <Fragment key={index}>{withLinks(part)}</Fragment>,
    );
}

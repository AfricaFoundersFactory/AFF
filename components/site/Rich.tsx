import { Fragment, type ReactNode } from "react";
import { typo } from "@/lib/site/typography";

const LINK = /\[([^\]]+)\]\(([^)]+)\)/g;

/** On a narrow screen an e-mail address breaks after its @, not in the middle of a word. */
function words(text: string, key: string): ReactNode {
  return (
    <Fragment key={key}>
      {typo(text)
        .split(/(?<=@)/)
        .map((part, index) => (
          <Fragment key={index}>
            {index ? <wbr /> : null}
            {part}
          </Fragment>
        ))}
    </Fragment>
  );
}

function withLinks(text: string): ReactNode[] {
  const parts: ReactNode[] = [];
  let last = 0;
  for (const match of text.matchAll(LINK)) {
    if (match.index > last) parts.push(words(text.slice(last, match.index), `t${last}`));
    const [, label, href] = match;
    parts.push(
      href.startsWith("http") ? (
        <a key={match.index} href={href} target="_blank" rel="noopener">
          {words(label, "l")}
        </a>
      ) : (
        <a key={match.index} href={href}>
          {words(label, "l")}
        </a>
      ),
    );
    last = match.index + match[0].length;
  }
  if (last < text.length) parts.push(words(text.slice(last), `t${last}`));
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

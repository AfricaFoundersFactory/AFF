import type { ReactNode } from "react";
import { SPRINT_COHORT, SPRINT_PAGE_PATH } from "@/lib/sprint/config";
import { GUIDES, guidePath, SPRINT_GUIDES, STARTUP_GUIDES } from "@/lib/site/guides";
import { STARTUP_OFFERS, STARTUPS_PATH } from "@/lib/site/startups";
import { typo } from "@/lib/site/typography";
import type { Article, Block, Guide, Question, Section, Source, Table } from "@/lib/site/types";
import { DRAWINGS } from "./drawings";
import { Rich } from "./Rich";
import "./article.css";

export type Step = { name: string; path: string };

export const longDate = (iso: string) =>
  new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(iso));

export function Drawing({ scene }: { scene: Guide["scene"] }) {
  return <svg className="dessin" viewBox="0 0 240 180" aria-hidden="true" dangerouslySetInnerHTML={{ __html: DRAWINGS[scene] }} />;
}

export function Trail({ steps }: { steps: Step[] }) {
  return (
    <nav className="ariane" aria-label="Fil d'Ariane">
      <ol>
        <li>
          <a href={SPRINT_PAGE_PATH}>Accueil</a>
        </li>
        {steps.map((step, index) => (
          <li key={step.path}>
            {index < steps.length - 1 ? <a href={step.path}>{step.name}</a> : <span aria-current="page">{step.name}</span>}
          </li>
        ))}
      </ol>
    </nav>
  );
}

function TableBlock({ table }: { table: Table }) {
  return (
    <figure className="tableau">
      <figcaption>
        {typo(table.caption)}
        {table.example ? <span>Exemple inventé pour la méthode</span> : null}
      </figcaption>
      <table>
        <thead>
          <tr>
            {table.head.map((cell) => (
              <th key={cell} scope="col">
                {typo(cell)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {table.rows.map((row) => (
            <tr key={row[0]}>
              {row.map((cell, index) =>
                index === 0 ? (
                  <th key={index} scope="row">
                    <Rich text={cell} />
                  </th>
                ) : (
                  <td key={index} data-label={typo(table.head[index])}>
                    <Rich text={cell} />
                  </td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}

function List({ items, ordered }: { items: string[]; ordered?: boolean }) {
  const Tag = ordered ? "ol" : "ul";
  return (
    <Tag>
      {items.map((item) => (
        <li key={item}>
          <Rich text={item} />
        </li>
      ))}
    </Tag>
  );
}

function BlockView({ block }: { block: Block }) {
  if (typeof block === "string") {
    return (
      <p>
        <Rich text={block} />
      </p>
    );
  }
  if ("message" in block) {
    return (
      <blockquote className="bulle">
        <p>{typo(block.message)}</p>
      </blockquote>
    );
  }
  if ("table" in block) return <TableBlock table={block.table} />;
  if ("title" in block) {
    return (
      <div className="encart">
        <h3>{typo(block.title)}</h3>
        {block.note ? (
          <p>
            <Rich text={block.note} />
          </p>
        ) : null}
        {block.list ? <List items={block.list} /> : null}
      </div>
    );
  }
  return <List items={block.list} ordered={block.ordered} />;
}

export function Questions({ items, title = "Questions fréquentes" }: { items: Question[]; title?: string }) {
  return (
    <section className="faq" aria-labelledby="questions">
      <h2 id="questions">{title}</h2>
      {items.map((item) => (
        <details key={item.q}>
          <summary>{typo(item.q)}</summary>
          <p>
            <Rich text={item.a} />
          </p>
        </details>
      ))}
    </section>
  );
}

/** Closing block of every long page: the Sprint (or the startup diagnostic), then guides for the same reader. */
export function Next({ text, except, startup }: { text: string; except?: string; startup?: boolean }) {
  const others = (startup ? [...STARTUP_GUIDES, SPRINT_GUIDES[3]] : SPRINT_GUIDES).filter((guide) => guide.slug !== except);
  const price = startup ? STARTUP_OFFERS.diagnostic.priceXof : SPRINT_COHORT.priceXof;
  return (
    <aside className="suite" aria-label="Pour aller plus loin">
      <div className="billet-sprint">
        <div>
          <h2>{startup ? "Ton dossier, relu avant l'investisseur" : "Le Sprint AFF, avec un coach en face de toi"}</h2>
          <p>
            <Rich text={text} />
          </p>
        </div>
        <div>
          <b>{typo(`${price.toLocaleString("fr-FR").replace(/\s/g, " ")} F`)}</b>
          <span>{startup ? STARTUP_OFFERS.diagnostic.name : typo(`${SPRINT_COHORT.name}, ${SPRINT_COHORT.dates}`)}</span>
          <a className="cta" href={startup ? `${STARTUPS_PATH}#demande-diagnostic` : `${SPRINT_PAGE_PATH}#inscription`}>
            {startup ? STARTUP_OFFERS.diagnostic.action : "Faire mon AFF Score"}
          </a>
        </div>
      </div>
      <h2>{GUIDES.some((guide) => guide.slug === except) ? "Les autres guides" : "Les guides gratuits"}</h2>
      <GuideCards guides={others} />
    </aside>
  );
}

export function GuideCards({ guides }: { guides: Guide[] }) {
  return (
    <ul className="cartes">
      {guides.map((guide) => (
        <li key={guide.slug}>
          <a href={guidePath(guide)}>
            <Drawing scene={guide.scene} />
            <span>
              <small>{guide.week ? `Semaine ${guide.week}` : "Pour une startup"}</small>
              <b>{guide.label}</b>
              {typo(guide.lead)}
            </span>
          </a>
        </li>
      ))}
    </ul>
  );
}

/** Table of contents, summary, sections, then questions and sources when there are some. */
export function Reading({
  summary,
  sections,
  questions,
  sources,
  sourcesTitle = "Sources",
  children,
}: {
  summary: string;
  sections: Section[];
  questions?: Question[];
  sources?: Source[];
  sourcesTitle?: string;
  children?: ReactNode;
}) {
  return (
    <div className="lecture">
      <nav className="sommaire" aria-label="Dans cette page">
        <b>Dans cette page</b>
        <ol>
          {sections.map((section) => (
            <li key={section.id}>
              <a href={`#${section.id}`}>{typo(section.title)}</a>
            </li>
          ))}
          {questions ? (
            <li>
              <a href="#questions">Questions fréquentes</a>
            </li>
          ) : null}
        </ol>
      </nav>
      <div className="corps">
        <div className="bref">
          <h2>En bref</h2>
          <p>
            <Rich text={summary} />
          </p>
        </div>
        {sections.map((section) => (
          <section key={section.id} aria-labelledby={section.id}>
            <h2 id={section.id}>{typo(section.title)}</h2>
            {section.blocks.map((block, index) => (
              <BlockView key={index} block={block} />
            ))}
          </section>
        ))}
        {questions ? <Questions items={questions} /> : null}
        {sources ? (
          <section className="sources" aria-labelledby="sources">
            <h2 id="sources">{sourcesTitle}</h2>
            <ul>
              {sources.map((source) => (
                <li key={source.url}>
                  <a href={source.url} target="_blank" rel="noopener">
                    {typo(source.label)}
                  </a>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
        {children}
      </div>
    </div>
  );
}

export function ArticlePage({
  article,
  steps,
  drawing,
  next,
  startup,
}: {
  article: Article;
  steps: Step[];
  drawing?: ReactNode;
  next: string;
  /** Written for startups: the closing block offers the diagnostic instead of the Sprint. */
  startup?: boolean;
}) {
  return (
    <>
      <article className="article">
        <header className={drawing ? "une avec-dessin" : "une"}>
          <div>
            <Trail steps={steps} />
            <h1>{typo(article.heading)}</h1>
            <p className="chapo">{typo(article.lead)}</p>
            <p className="signature">
              Par Africa Founders Factory, mis à jour le <time dateTime={article.updated}>{longDate(article.updated)}</time>
            </p>
          </div>
          {drawing}
        </header>
        <Reading summary={article.summary} sections={article.sections} questions={article.questions} sources={article.sources} />
      </article>
      <Next text={next} except={article.slug} startup={startup} />
    </>
  );
}

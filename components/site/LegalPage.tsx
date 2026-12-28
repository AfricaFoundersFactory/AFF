import { setRequestLocale } from "next-intl/server";
import type { Metadata } from "next";
import type { Locale } from "@/i18n/routing";
import { LEGAL_PAGES, LEGAL_UPDATED, legalPath, type LegalPage } from "@/lib/site/legal";
import { pageMetadata } from "@/lib/site/metadata";
import { legalGraph } from "@/lib/site/structured-data";
import { typo } from "@/lib/site/typography";
import { longDate, Reading, Trail } from "./Article";
import { JsonLd } from "./JsonLd";
import { MeasureChoice } from "./MeasureChoice";

export const legalMetadata = (page: LegalPage): Metadata =>
  pageMetadata({ title: page.seoTitle, description: page.description, path: legalPath(page) });

/** Personal data, terms and cookies: same layout as the guides, without the offer at the end. */
export function legalRoute(page: LegalPage) {
  const path = legalPath(page);
  const steps = [{ name: page.label, path }];
  return async function LegalRoute({ params }: { params: Promise<{ locale: string }> }) {
    const { locale } = await params;
    setRequestLocale(locale as Locale);
    return (
      <>
        <JsonLd data={legalGraph(page, path, steps)} />
        <article className="article legal">
          <header className="une">
            <div>
              <Trail steps={steps} />
              <h1>{typo(page.heading)}</h1>
              <p className="chapo">{typo(page.lead)}</p>
              <p className="signature">
                Version du <time dateTime={LEGAL_UPDATED}>{longDate(LEGAL_UPDATED)}</time>
              </p>
            </div>
          </header>
          <Reading summary={page.summary} sections={page.sections} sources={page.sources} sourcesTitle="Textes officiels">
            {page.slug === "cookies" ? <MeasureChoice /> : null}
            <nav className="voisines" aria-label="Les autres pages d'information">
              {LEGAL_PAGES.filter((other) => other.slug !== page.slug).map((other) => (
                <a key={other.slug} href={legalPath(other)}>
                  {other.label}
                </a>
              ))}
            </nav>
          </Reading>
        </article>
      </>
    );
  };
}

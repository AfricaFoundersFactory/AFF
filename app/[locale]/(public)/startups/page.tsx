import type { Metadata } from "next";
import Link from "next/link";
import { setRequestLocale } from "next-intl/server";
import { Questions, Trail } from "@/components/site/Article";
import { Dilution } from "@/components/site/Dilution";
import { InvestorGame } from "@/components/site/InvestorGame";
import { JsonLd } from "@/components/site/JsonLd";
import { StartupForm } from "@/components/site/StartupForm";
import { DUO, EXPERT_DRAWINGS, STEP_DRAWINGS } from "@/components/site/startup-drawings";
import type { Locale } from "@/i18n/routing";
import { pageMetadata, STARTUP_IMAGE } from "@/lib/site/metadata";
import {
  DISCLAIMER,
  EXPERTS,
  FOR_YOU,
  REFUSALS,
  SAMPLE_REPORT,
  SPRINT_FIRST,
  STARTUP_OFFERS,
  STARTUP_QUESTIONS,
  STARTUPS,
  STARTUPS_PATH,
  STEPS,
  type OfferKey,
} from "@/lib/site/startups";
import { guidePath, STARTUP_GUIDES } from "@/lib/site/guides";
import { startupsGraph } from "@/lib/site/structured-data";
import { typo } from "@/lib/site/typography";
import { formatXof, SPRINT_COHORT, SPRINT_PAGE_PATH } from "@/lib/sprint/config";
import "@/components/site/startups.css";

const TRAIL = [{ name: "Startups", path: STARTUPS_PATH }];
export const metadata: Metadata = pageMetadata({ title: STARTUPS.seoTitle, description: STARTUPS.description, path: STARTUPS_PATH, image: STARTUP_IMAGE });

const Drawing = ({ svg, className }: { svg: string; className?: string }) => (
  <div className={className} dangerouslySetInnerHTML={{ __html: svg }} />
);

/** Point of the half-circle gauge, 0 to 100 from left to right. */
const at = (value: number, radius: number) => {
  const angle = Math.PI * (1 - value / 100);
  return `${(100 + radius * Math.cos(angle)).toFixed(1)},${(100 - radius * Math.sin(angle)).toFixed(1)}`;
};

export default async function StartupsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  const { score, start, themes } = SAMPLE_REPORT;

  return (
    <>
      <JsonLd data={startupsGraph(TRAIL)} />
      <div className="article startups">
        <header className="tete">
          <div>
            <Trail steps={TRAIL} />
            <h1>{STARTUPS.heading}</h1>
            <p className="chapo">{STARTUPS.lead}</p>
            <div className="choix">
              <a className="cta" href="#demande-programme">
                Demander une place
              </a>
              <a className="lien" href="#prix-startup">
                Voir les prix
              </a>
            </div>
          </div>
          <InvestorGame>
            <Drawing className="duo" svg={DUO} />
          </InvestorGame>
        </header>

        <section className="zone">
          <div className="pour">
            <div>
              <h2>{typo("C'est pour toi si")}</h2>
              <ul>
                {FOR_YOU.map((item) => (
                  <li key={item}>{typo(item)}</li>
                ))}
              </ul>
            </div>
            <div className="dabord">
              <h2>Commence par le Sprint si</h2>
              <ul>
                {SPRINT_FIRST.map((item) => (
                  <li key={item}>{typo(item)}</li>
                ))}
              </ul>
              <p>
                <a href={SPRINT_PAGE_PATH}>Le Sprint AFF</a>, en groupe de dix, coûte {typo(formatXof(SPRINT_COHORT.priceXof))}.
              </p>
            </div>
          </div>
        </section>

        <section className="zone rose">
          <div className="rapport">
            <div>
              <h2>Un rapport que tu peux mettre sur la table</h2>
              <p>Marouane lit ton dossier et note dix thèmes. Tu sais ce qui rassure, ce qui bloque, et par quoi commencer.</p>
              <p>À la fin du programme, on refait le calcul. Tu vois le chemin.</p>
            </div>
            <figure className="feuille">
              <figcaption>Exemple de rapport</figcaption>
              <svg viewBox="0 0 200 116" role="img" aria-label={`${score} sur 100 à la fin, ${start} au départ`}>
                <path d={`M${at(0, 80)}A80,80 0 0 1 ${at(100, 80)}`} fill="none" stroke="#3F15291c" strokeWidth="22" />
                <path d={`M${at(0, 80)}A80,80 0 0 1 ${at(score, 80)}`} fill="none" stroke="#8C1747" strokeWidth="22" />
                <path d={`M${at(start, 66)}L${at(start, 95)}`} stroke="#3F1529" strokeWidth="3" />
                <text x="100" y="98" textAnchor="middle">
                  {score}
                </text>
              </svg>
              <p>
                <strong>Presque prêt.</strong> Parti de {start} sur 100. Il reste trois points à régler.
              </p>
              <ul>
                {themes.map((theme) => (
                  <li key={theme.name}>
                    <span>{theme.name}</span>
                    <span className="barre-note">
                      <i style={{ width: `${theme.score}%` }} className={theme.score < 50 ? "faible" : undefined} />
                    </span>
                    <b>{theme.score}</b>
                  </li>
                ))}
              </ul>
            </figure>
          </div>
        </section>

        <section className="zone menthe">
          <h2>Huit semaines, quatre étapes</h2>
          <p className="sous">Une séance par semaine sur Google Meet, avec Marouane ou un coach du sujet. Entre deux séances, tu avances sur ton dossier.</p>
          <ol className="etapes">
            {STEPS.map((step, i) => (
              <li key={step.name}>
                <Drawing svg={STEP_DRAWINGS[i]} />
                <div>
                  <p className="quand">{typo(step.when)}</p>
                  <h3>{step.name}</h3>
                  <p>{typo(step.text)}</p>
                  <p className="repart">
                    <b>Tu repars avec</b>
                    {typo(step.result)}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section className="zone">
          <h2>{typo("Combien vas-tu garder ?")}</h2>
          <p className="sous">{typo("Essaie, avant de discuter d'un montant. C'est l'une des premières choses qu'on calcule ensemble.")}</p>
          <Dilution />
        </section>

        <section className="zone miel">
          <h2>Marouane, et un coach pour chaque sujet</h2>
          <p className="sous">
            <Link prefetch={false} href="/fr/marouane-jebbar">Marouane Jebbar</Link> te suit du début à la fin. Selon ce que ta startup doit régler, des coachs
            spécialisés mènent une partie des séances.
          </p>
          <ul className="experts">
            {EXPERTS.map((expert, i) => (
              <li key={expert.name}>
                <div style={{ background: expert.tint }} dangerouslySetInnerHTML={{ __html: EXPERT_DRAWINGS[i] }} />
                <h3>{expert.name}</h3>
                <p>{expert.what}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="zone menthe" id="prix-startup">
          <h2>Deux façons de commencer</h2>
          <div className="prix-startup">
            {(Object.keys(STARTUP_OFFERS) as OfferKey[]).map((key) => {
              const offer = STARTUP_OFFERS[key];
              return (
                <article key={key} className={key}>
                  <h3>{offer.name}</h3>
                  <p>{offer.pitch}</p>
                  <p className="montant">{typo(formatXof(offer.priceXof))}</p>
                  <ul>
                    {offer.items.map((item) => (
                      <li key={item}>{typo(item)}</li>
                    ))}
                  </ul>
                  <a className="cta" href={`#demande-${key}`}>
                    {offer.action}
                  </a>
                </article>
              );
            })}
          </div>
          <p className="sous">
            {typo("Payé en une fois, avant de commencer. Si tu continues dans les 30 jours, le prix du diagnostic est déduit du programme.")}
          </p>
        </section>

        <section className="zone">
          <h2>{typo("Ce qu'on ne fera pas")}</h2>
          <ul className="refus">
            {REFUSALS.map((item) => (
              <li key={item.title}>
                <h3>{item.title}</h3>
                <p>{typo(item.text)}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="zone rose">
          <div className="etroit">
            <Questions items={STARTUP_QUESTIONS} title="Tes questions" />
            <h2 className="a-lire">Commence seul, dès ce soir</h2>
            <ul className="lire">
              {STARTUP_GUIDES.map((guide) => (
                <li key={guide.slug}>
                  <Link prefetch={false} href={guidePath(guide)}>
                    <b>{guide.label}</b>
                    {typo(guide.lead)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="zone fin" id="demande" aria-labelledby="t-demande">
          <span id="demande-diagnostic" />
          <span id="demande-programme" />
          <div className="etroit">
            <h2 id="t-demande">Parle-nous de ta startup</h2>
            <p className="sous">Cinq réponses suffisent. Marouane lit chaque demande lui-même.</p>
            <StartupForm />
            <noscript>
              <p>Ce formulaire a besoin de JavaScript. Écris-nous à contact@africafoundersfactory.com.</p>
            </noscript>
            <p className="mention">{typo(DISCLAIMER)}</p>
          </div>
        </section>
      </div>
    </>
  );
}

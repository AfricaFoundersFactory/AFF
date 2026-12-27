/* eslint-disable @next/next/no-img-element -- small, already optimised files shared with the static home page */
import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { Next, Questions, Trail } from "@/components/site/Article";
import { JsonLd } from "@/components/site/JsonLd";
import { Rich } from "@/components/site/Rich";
import type { Locale } from "@/i18n/routing";
import { CREDENTIALS, FOUNDER, FOUNDER_QUESTIONS, PATH, PHOTOS, PRESS, ROLES } from "@/lib/site/marouane";
import { pageMetadata } from "@/lib/site/metadata";
import { founderGraph } from "@/lib/site/structured-data";
import { typo } from "@/lib/site/typography";
import "@/components/site/founder.css";

const URL_PATH = `/fr/${FOUNDER.slug}`;
const STEPS = [{ name: FOUNDER.name, path: URL_PATH }];
const img = (file: string) => `/sprint/img/${file}`;

export const metadata: Metadata = pageMetadata({ ...FOUNDER, title: FOUNDER.seoTitle, path: URL_PATH });

export default async function FounderPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);

  return (
    <>
      <JsonLd data={founderGraph(FOUNDER_QUESTIONS, STEPS)} />
      <div className="article fondateur">
        <header className="une">
          <div>
            <Trail steps={STEPS} />
            <h1>{typo("Marouane Jebbar, coach de startups en Côte d'Ivoire")}</h1>
            <p className="chapo">{typo(FOUNDER.lead)}</p>
            <p className="signature liens">
              <a href={FOUNDER.website} target="_blank" rel="noopener">
                Son site officiel
              </a>
              <a href={FOUNDER.linkedin} target="_blank" rel="noopener">
                LinkedIn
              </a>
            </p>
          </div>
          <div className="portrait">
            <img src={img("marouane.webp")} alt="Marouane Jebbar" width={800} height={807} />
          </div>
        </header>

        <div className="colonne">
          <div className="exploits">
            <div>
              <b>1er drone</b>
              <p>{typo("made in Côte d'Ivoire")}</p>
            </div>
            <div>
              <b>{typo("120 M F")}</b>
              <p>{typo("de chiffre d'affaires dès la première année")}</p>
            </div>
            <div>
              <b>Ambassadeur</b>
              <p>
                <Rich text="de l'innovation, auprès du [Ministère de la Transition Numérique et de l'Innovation Technologique](https://www.telecom.gouv.ci/), en Côte d'Ivoire" />
              </p>
            </div>
            <div>
              <b>Top 10</b>
              <p>
                <Rich text="sur 314 candidatures africaines, au programme [Africa4Future](https://spaceinafrica.com/2019/04/03/apply-for-airbus-bizlab-initiative-africa4future-internship/) d'Airbus et de la GIZ" />
              </p>
              <span className="logos">
                <span>
                  <img className="airbus" src={img("airbus.webp")} alt="Airbus" width={261} height={50} loading="lazy" />
                </span>
                <span>
                  <img className="giz" src={img("giz.webp")} alt="GIZ, coopération internationale allemande" width={226} height={186} loading="lazy" />
                </span>
              </span>
            </div>
            <div>
              <b>Grant Solana</b>
              <p>
                <Rich text="obtenu auprès de la [Solana Foundation](https://solana.org/), projet livré à 100 %" />
              </p>
              <span className="logos">
                <img className="solana" src={img("solana-foundation.webp")} alt="Solana Foundation" width={420} height={72} loading="lazy" />
              </span>
            </div>
          </div>

          <section aria-labelledby="parcours">
            <h2 id="parcours">Son parcours</h2>
            <ol className="parcours">
              {PATH.map((step) => (
                <li key={step.when}>
                  <b>{step.when}</b>
                  <p>{typo(step.what)}</p>
                </li>
              ))}
            </ol>
          </section>

          <section aria-labelledby="terrain">
            <h2 id="terrain">Sur le terrain</h2>
            <ul className="galerie">
              {PHOTOS.map((photo) => (
                <li key={photo.file}>
                  <figure>
                    <img src={img(photo.file)} alt={photo.alt} width={photo.width} height={photo.height} loading="lazy" decoding="async" />
                    <figcaption>{photo.caption}</figcaption>
                  </figure>
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="structures">
            <h2 id="structures">{typo("Ce qu'il dirige et ce qu'il a fondé")}</h2>
            <ul className="structures">
              {ROLES.map((item) => (
                <li key={item.name}>
                  <span className="marque">
                    <img className={item.logo.label ? "signe" : undefined} src={img(item.logo.file)} alt={item.logo.label ? "" : item.name} width={item.logo.width} height={item.logo.height} loading="lazy" />
                    {item.logo.label}
                  </span>
                  <p>
                    <b>{item.role}</b>
                    {typo(item.what)}
                    {item.url ? (
                      <a href={item.url} target="_blank" rel="noopener" aria-label={`${item.url.includes("facebook") ? "Voir la page Facebook" : "Voir le site"} de ${item.name}`}>
                        {item.url.includes("facebook") ? "Voir la page Facebook" : "Voir le site"}
                      </a>
                    ) : null}
                  </p>
                </li>
              ))}
            </ul>
          </section>

          <section className="deux" aria-label="Certifications et presse">
            <div>
              <h2>Ses certifications</h2>
              <ul>
                {CREDENTIALS.map((item) => (
                  <li key={item}>{typo(item)}</li>
                ))}
              </ul>
            </div>
            <div>
              <h2>{typo("Ce que la presse a écrit")}</h2>
              <ul>
                {PRESS.map((item) => (
                  <li key={item.url}>
                    <a href={item.url} target="_blank" rel="noopener">
                      {typo(item.label)}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          <Questions items={FOUNDER_QUESTIONS} />
        </div>
      </div>
      <Next text="Marouane suit dix projets par promo, pas davantage. Quatre semaines pour trouver tes clients, fixer ton prix, vendre et préparer ton pitch." />
    </>
  );
}

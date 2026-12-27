import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { GuideCards, Trail } from "@/components/site/Article";
import { JsonLd } from "@/components/site/JsonLd";
import type { Locale } from "@/i18n/routing";
import { GUIDES, guidePath } from "@/lib/site/guides";
import { pageMetadata } from "@/lib/site/metadata";
import { PROGRAMMES } from "@/lib/site/programmes";
import { guidesGraph } from "@/lib/site/structured-data";
import { typo } from "@/lib/site/typography";

const STEPS = [{ name: "Guides", path: "/fr/guides" }];

export const metadata: Metadata = pageMetadata({
  title: "Guides gratuits pour lancer son projet en Afrique de l'Ouest",
  description:
    "Quatre guides gratuits pour les porteurs de projet : valider ton idée, fixer ton prix, trouver tes premiers clients et préparer ton pitch.",
  path: "/fr/guides",
});

export default async function GuidesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);

  return (
    <div className="article">
      <JsonLd data={guidesGraph(GUIDES.map((guide) => ({ heading: guide.heading, path: guidePath(guide) })), STEPS)} />
      <header className="une">
        <div>
          <Trail steps={STEPS} />
          <h1>Lancer ton projet, étape par étape</h1>
          <p className="chapo">
            {typo(
              "Quatre guides gratuits, un par semaine du Sprint AFF. Tu peux les suivre seul, dans l'ordre, avec un cahier et un téléphone.",
            )}
          </p>
        </div>
      </header>
      <div className="liste-guides">
        <GuideCards guides={GUIDES} />
        <a className="encart lien-choix" href={`/fr/${PROGRAMMES.slug}`}>
          <b>{typo("Tu cherches plutôt quelqu'un pour t'accompagner ?")}</b>
          {typo("Nous avons comparé les programmes disponibles en Côte d'Ivoire : durée, prix et public.")}
        </a>
      </div>
    </div>
  );
}

import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { GuideCards, Trail } from "@/components/site/Article";
import { JsonLd } from "@/components/site/JsonLd";
import type { Locale } from "@/i18n/routing";
import { GUIDES, guidePath, SPRINT_GUIDES, STARTUP_GUIDES } from "@/lib/site/guides";
import { pageMetadata } from "@/lib/site/metadata";
import { PROGRAMMES } from "@/lib/site/programmes";
import { guidesGraph } from "@/lib/site/structured-data";
import { typo } from "@/lib/site/typography";

const STEPS = [{ name: "Guides", path: "/fr/guides" }];

export const metadata: Metadata = pageMetadata({
  title: "Guides gratuits pour lancer son projet en Afrique de l'Ouest",
  description:
    "Six guides gratuits : valider ton idée, fixer ton prix, trouver tes premiers clients, préparer ton pitch, lever des fonds et ranger ta data room.",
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
              "Six guides gratuits. Les quatre premiers suivent les semaines du Sprint AFF : tu peux les faire seul, avec un cahier et un téléphone. Les deux autres préparent une levée de fonds.",
            )}
          </p>
        </div>
      </header>
      <div className="liste-guides">
        <h2>Un guide par semaine du Sprint</h2>
        <GuideCards guides={SPRINT_GUIDES} />
        <h2>Parler à un investisseur</h2>
        <GuideCards guides={STARTUP_GUIDES} />
        <a className="encart lien-choix" href={`/fr/${PROGRAMMES.slug}`}>
          <b>{typo("Tu cherches plutôt quelqu'un pour t'accompagner ?")}</b>
          {typo("Nous avons comparé les programmes disponibles en Côte d'Ivoire : durée, prix et public.")}
        </a>
      </div>
    </div>
  );
}

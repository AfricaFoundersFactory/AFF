import { formatXof, SPRINT_COHORT } from "@/lib/sprint/config";
import { GUIDES, guidePath } from "@/lib/site/guides";
import { COMPANY } from "@/lib/site/company";
import { LEGAL_PAGES, legalPath } from "@/lib/site/legal";
import { FOUNDER } from "@/lib/site/marouane";
import { STARTUP_OFFERS, STARTUPS, STARTUPS_PATH } from "@/lib/site/startups";
import { PROGRAMMES } from "@/lib/site/programmes";
import { CONTACT_EMAIL, HOME_URL, organisation, SITE_URL } from "@/lib/site/structured-data";

export const dynamic = "force-static";

/** Plain-text summary for AI assistants that look for one. Built from the same data as the pages. */
export function GET() {
  const { description, disambiguatingDescription } = organisation() as Record<string, string>;
  const link = (title: string, path: string, text: string) => `- [${title}](${SITE_URL}${path}) : ${text}`;
  const text = `# Africa Founders Factory (AFF)

> ${description}

${disambiguatingDescription}

- Coach : ${FOUNDER.lead}
- Sprint AFF, ${SPRINT_COHORT.name} : ${SPRINT_COHORT.dates}, ${SPRINT_COHORT.sessions} séances en direct sur Google Meet, le lundi et le jeudi à 21 h GMT.
- Groupe : ${SPRINT_COHORT.places} projets au maximum, à partir de ${SPRINT_COHORT.minimum}.
- Prix : ${formatXof(SPRINT_COHORT.priceXof).replaceAll("\u00a0", " ")}, payés en une fois.
- Startups qui ont déjà des clients : ${Object.values(STARTUP_OFFERS).map((offer) => `${offer.name}, ${offer.priceXof.toLocaleString("fr-FR").replace(/\s/g, " ")} F CFA`).join(" ; ")}.
- Projets acceptés : SaaS, jeu, appli, marque, boutique, service, projet agricole, même au stade de l'idée.
- Langue : français. Contact : ${CONTACT_EMAIL}
- Éditeur : ${COMPANY.name}, société du Wyoming (États-Unis), n° ${COMPANY.number}.

## Pages

- [Sprint AFF](${HOME_URL}) : programme, coach, confidentialité, prix et questions.
${link(FOUNDER.seoTitle, `/fr/${FOUNDER.slug}`, FOUNDER.description)}
${link(PROGRAMMES.heading, `/fr/${PROGRAMMES.slug}`, PROGRAMMES.description)}
${link("Programme Startup", STARTUPS_PATH, STARTUPS.description)}
${LEGAL_PAGES.map((page) => link(page.heading, legalPath(page), page.description)).join("\n")}

## Guides gratuits

${GUIDES.map((guide) => link(guide.heading, guidePath(guide), guide.description)).join("\n")}
`;
  return new Response(text, { headers: { "content-type": "text/plain; charset=utf-8" } });
}

import type { Question, Source } from "./types";

/**
 * Marouane Jebbar's page. Facts come from him, from his official site or from
 * the articles listed in PRESS. No testimonial, no name of a client project
 * (they are confidential).
 *
 * Owner decision, 27 December 2026: never introduce him with "le premier drone
 * made in Côte d'Ivoire" again. Lead with CI Drone's position and revenue,
 * Airbus, UNDP, the ministry, Solana Foundation, AARDA and his ISO certificates.
 * Airbus accelerated his company for six months: never write that he "worked with" Airbus. With UNDP and Solana
 * Foundation, say they collaborated.
 */
const SPUTNIK =
  "https://fr.sputniknews.africa/20190820/marouane-jebbar-infatigable-pionnier-dune-industrie-du-drone-en-plein-essor-en-cote-divoire-1041956847.html";

export const FOUNDER = {
  slug: "marouane-jebbar",
  name: "Marouane Jebbar",
  seoTitle: "Marouane Jebbar, coach de startups en Côte d'Ivoire",
  description:
    "CI Drone, N°1 du drone en Côte d'Ivoire, six mois d'accélération chez Airbus, PNUD, Solana : le parcours de Marouane Jebbar, coach du Sprint AFF.",
  lead: "Marouane Jebbar a fondé CI Drone, N°1 du drone en Côte d'Ivoire. Accéléré six mois par Airbus, il a collaboré avec le PNUD et la Solana Foundation sur des projets d'envergure. Chairman de l'AARDA, Ambassadeur de l'innovation et deux fois certifié ISO, il met cette expérience au service de dix projets par promo.",
  published: "2026-12-27",
  updated: "2026-12-27",
  website: "https://marouanejebbar.com/",
  linkedin: "https://ci.linkedin.com/in/jebbar-marouane",
} as const;

/** The four figures of the coach section. Same text on the home page: lib/site/site.test.ts compares them. */
export const FIGURES: { value: string; text: string }[] = [
  { value: "N°1", text: `du drone en Côte d'Ivoire, avec CI Drone. [« Leader incontestable », écrit Sputnik Afrique](${SPUTNIK})` },
  { value: "120 M F", text: "de chiffre d'affaires dès la première année" },
  { value: "Top 10", text: "parmi 314 startups africaines candidates, sélection d'Airbus et de la GIZ" },
  { value: "25 jeunes", text: "formés aux technologies du drone par sa fondation, Africa Drone Valley" },
];

type Logo = { file: string; alt: string; width: number; height: number; name: string; tile?: boolean };

/** Who he worked with. The logos are the files he supplied, never redrawn. */
export const PARTNERS: { title: string; text: string; logos?: Logo[]; badges?: string[]; wide?: boolean }[] = [
  {
    title: "Accéléré six mois par Airbus",
    text: "Entre Nairobi, Berlin, Francfort, Toulouse et Paris, avec [Africa4Future](https://spaceinafrica.com/2019/04/03/apply-for-airbus-bizlab-initiative-africa4future-internship/), le programme d'Airbus et de la GIZ. Il a exposé au Paris Air Show 2019 avec le soutien d'Airbus Defence and Space. [Lire le communiqué d'Airbus](https://www.airbus.com/sites/default/files/07d939c1d20e9ad1659c63ad52f502ae_EN-Africa4Future-Finalists.pdf)",
    wide: true,
    logos: [
      { file: "airbus.webp", alt: "Airbus", width: 261, height: 50, name: "airbus", tile: true },
      { file: "giz.webp", alt: "GIZ, coopération internationale allemande", width: 226, height: 186, name: "giz", tile: true },
    ],
  },
  {
    title: "Robots et IA avec le PNUD",
    text: "En pleine crise du Covid-19, une collaboration sur un rover et un sas de désinfection équipés d'intelligence artificielle.",
    logos: [{ file: "pnud.webp", alt: "PNUD, Programme des Nations unies pour le développement", width: 300, height: 300, name: "pnud" }],
  },
  {
    title: "Ambassadeur de l'innovation",
    text: "auprès du [Ministère de la Transition Numérique et de l'Innovation Technologique](https://www.telecom.gouv.ci/), en Côte d'Ivoire.",
    logos: [
      {
        file: "ministere-transition-numerique.webp",
        alt: "Ministère de la Transition Numérique et de l'Innovation Technologique, République de Côte d'Ivoire",
        width: 797,
        height: 220,
        name: "ministere",
        tile: true,
      },
    ],
  },
  {
    title: "Expert blockchain et RWA",
    text: "Soutenu par la [Solana Foundation](https://solana.org/) : grant obtenu, projet livré à 100 %. Les RWA sont des biens réels, représentés sur la blockchain.",
    logos: [{ file: "solana-foundation.webp", alt: "Solana Foundation", width: 420, height: 72, name: "solana" }],
  },
  {
    title: "Deux certifications ISO",
    text: "Management de l'intelligence artificielle et sécurité de l'information. Il est aussi expert en business intelligence.",
    badges: ["42001", "27001"],
  },
];

type Step = { when: string; what: string };

/**
 * Dates from his official site, revenue from Sputnik Afrique (20 August 2019), selection from Airbus. Sputnik also
 * ranks his company second of the ten finalists; Airbus does not, and lists them alphabetically, so we say "top 10".
 */
export const PATH: Step[] = [
  { when: "Octobre 2017", what: "Il fonde Côte d'Ivoire Drone à Abidjan. L'entreprise réalise 120 millions F de chiffre d'affaires dès sa première année." },
  {
    when: "Janvier 2019",
    what: "Airbus et la GIZ choisissent son entreprise dans le top 10 d'Africa4Future, parmi 314 candidatures de 19 pays africains. Six mois d'accélération suivent, entre Nairobi, Berlin, Francfort, Toulouse et Paris.",
  },
  {
    when: "Juin 2019",
    what: "Il expose au Paris Air Show, au Bourget, avec le soutien d'Airbus Defence and Space. Les dix finalistes créent l'AARDA, l'African Aerospace and Remote Data Alliance, dont il est aujourd'hui chairman.",
  },
  { when: "Depuis 2019", what: "Il préside la fondation Africa Drone Valley, qui a formé 25 jeunes aux technologies du drone." },
  { when: "2020", what: "En pleine crise du Covid-19, son équipe collabore avec le PNUD Côte d'Ivoire. Elle conçoit et livre un rover et un sas de désinfection équipés d'intelligence artificielle." },
  { when: "Ambassadeur", what: "Le ministère ivoirien chargé du numérique le nomme Ambassadeur de l'innovation." },
  { when: "Blockchain", what: "Avec Wakama, il inscrit des données agricoles vérifiables sur la blockchain. La Solana Foundation soutient ce projet par un grant, livré à 100 %." },
  { when: "Février 2027", what: "Il ouvre la Promo 01 du Sprint AFF : dix projets, quatre semaines." },
];

type Role = { name: string; role: string; what: string; url?: string; logo: { file: string; width: number; height: number; label?: string } };

export const ROLES: Role[] = [
  { name: "CI Drone", role: "Fondateur", what: "Créée à Abidjan en 2017. Fabrication de drones, cartographie, mines, agriculture et BTP.", logo: { file: "ci-drone.svg", width: 1574, height: 566 } },
  { name: "Wakama Edge Ventures", role: "Fondateur", what: "Groupe africain de technologie et d'innovation, États-Unis.", url: "https://wakamaedgeventures.com/fr", logo: { file: "wakama-edge-ventures.webp", width: 440, height: 126 } },
  { name: "Wakama CI", role: "CTO", what: "Satellite, capteurs et IA au service du crédit agricole, Côte d'Ivoire.", url: "https://wakama.farm/fr", logo: { file: "wakama.webp", width: 52, height: 54, label: "Wakama CI" } },
  { name: "Africa Drone Valley", role: "Président", what: "Fondation de formation et d'incubation aux métiers du drone et de la robotique.", url: "https://web.facebook.com/AfricaDroneValley", logo: { file: "africa-drone-valley.webp", width: 348, height: 256 } },
  { name: "AARDA", role: "Chairman", what: "African Aerospace and Remote Data Alliance, Francfort. Née avec les dix finalistes d'Africa4Future.", logo: { file: "aarda.svg", width: 4372, height: 1660 } },
];

export const CREDENTIALS = [
  "Certifié ISO/IEC 42001, management de l'intelligence artificielle",
  "Certifié ISO/IEC 27001, sécurité de l'information",
  "Expert en business intelligence",
];

export const PHOTOS = [
  { file: "marouane-jebbar-ambassadeur-innovation.webp", width: 480, height: 600, alt: "Marouane Jebbar reçoit son titre d'Ambassadeur de l'innovation, devant le drapeau ivoirien", caption: "La remise du titre d'Ambassadeur de l'innovation" },
  { file: "marouane-jebbar-paris-air-lab.webp", width: 400, height: 500, alt: "Marouane Jebbar présente son entreprise sur la scène du Paris Air Lab, au Bourget", caption: "Sur scène au Paris Air Lab, au Bourget" },
  { file: "marouane-jebbar-airbus-bizlab.webp", width: 480, height: 600, alt: "Marouane Jebbar présente devant le programme Africa4Future d'Airbus BizLab", caption: "Chez Airbus BizLab, programme Africa4Future" },
  { file: "marouane-jebbar-airbus-defence-space.webp", width: 480, height: 600, alt: "Marouane Jebbar au pupitre d'Airbus Defence and Space", caption: "Au pupitre d'Airbus Defence and Space" },
  { file: "marouane-jebbar-microsoft-afrika-verein.webp", width: 400, height: 500, alt: "Marouane Jebbar intervient chez Microsoft, avec l'Afrika-Verein", caption: "Chez Microsoft, avec l'Afrika-Verein" },
] as const;

/** Same ten articles as the press section of the home page. */
export const PRESS: Source[] = [
  { label: "Africa's Top 10 Tech Start-Ups Selected For #Africa4Future Accelerator Programme, Airbus, 17 janvier 2019", url: "https://www.airbus.com/sites/default/files/07d939c1d20e9ad1659c63ad52f502ae_EN-Africa4Future-Finalists.pdf" },
  { label: "Marouane Jebbar, drone de destin, TelQuel, 6 septembre 2019", url: "https://telquel.ma/2019/09/06/marouane-jebbar-drone-de-destin_1650085" },
  { label: "Parcours. Marouane Jebbar, un as des technologies des drones en Côte d'Ivoire, Le360, 29 octobre 2019", url: "https://fr.le360.ma/economie/parcours-marouane-jebbar-un-as-des-technologies-des-drones-en-cote-divoire-201332/" },
  { label: "Marouane Jebbar, infatigable pionnier d'une industrie du drone en plein essor en Côte d'Ivoire, Sputnik Afrique, 20 août 2019", url: SPUTNIK },
  { label: "Farmers, miners in Ivory Coast embrace use of drones, Africanews, 3 juin 2020", url: "https://www.africanews.com/2020/06/03/farmers-miners-in-ivory-coast-embrace-use-of-drones" },
  { label: "Mon entreprise. Maroc : Marouane Jebbar, CEO Côte d'Ivoire Drone, Africa 24, décembre 2018", url: "https://www.youtube.com/watch?v=gQ3ECfsvIK8" },
  { label: "Côte d'Ivoire : Marouane Jebbar, un passionné de drones, Medi1 News, 25 décembre 2018", url: "https://www.medi1news.com/fr/article/139269" },
  { label: "Diaspora : ces MRE qui font la fierté du Maroc, LesEco, juillet 2021", url: "https://leseco.ma/maroc/diaspora-ces-mre-qui-font-la-fierte-du-maroc.html" },
  { label: "Côte d'Ivoire Drone retenue dans un programme d'incubation d'Airbus, Le360 Afrique, 23 janvier 2019", url: "https://afrique.le360.ma/maroc/politique/2019/01/23/24828-cote-divoire-la-start-cote-divoire-drone-retenue-dans-un-programme-dincubation-dairbus-24828/" },
  { label: "Des startups ouest-africaines parmi les finalistes du Bizlab #Africa4Future, CIO Mag, janvier 2019", url: "https://cio-mag.com/des-startups-ouest-africaines-parmi-les-finalistes-du-bizlab-africa4future-dont-une-malienne-et-une-ivoirienne/" },
];

export const FOUNDER_QUESTIONS: Question[] = [
  {
    q: "Comment travailler avec Marouane Jebbar ?",
    a: "En groupe, avec le Sprint AFF : quatre semaines en ligne, dix projets, 50 000 F. En individuel, avec une séance d'une heure à 20 000 F. Dans les deux cas, commence par l'AFF Score : sept questions, gratuites, pour savoir ce qui bloque ton projet.",
  },
  {
    q: "Il accompagne quels projets ?",
    a: "Tous ceux qu'on peut vendre : SaaS, jeu, appli, marque, boutique, service ou projet agricole. Le Sprint ne porte pas sur la technique. Il porte sur les clients, le prix, la vente et le pitch.",
  },
  {
    q: "Africa Founders Factory est liée à Founders Factory Africa ?",
    a: "Non. Founders Factory Africa était un investisseur basé à Johannesburg, qui a pris le nom de 54 Collective en août 2024. Africa Founders Factory (AFF) est un programme de coaching créé en Côte d'Ivoire par Marouane Jebbar. Les deux n'ont aucun lien.",
  },
  {
    q: "Comment le contacter pour une interview ou une intervention ?",
    a: "Écris à [contact@africafoundersfactory.com](mailto:contact@africafoundersfactory.com) en précisant le sujet, la date et le format.",
  },
];

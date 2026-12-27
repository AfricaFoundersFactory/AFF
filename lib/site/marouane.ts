import type { Question, Source } from "./types";

/**
 * Marouane Jebbar's page. Everything here is either already on the home page
 * or in one of the articles listed in PRESS. No testimonial, no figure
 * without a source, no name of a client project (they are confidential).
 */
export const FOUNDER = {
  slug: "marouane-jebbar",
  name: "Marouane Jebbar",
  seoTitle: "Marouane Jebbar, coach de startups en Côte d'Ivoire",
  description:
    "Fondateur de CI Drone et de Wakama Edge Ventures, Ambassadeur de l'innovation, top 10 Africa4Future : le parcours de Marouane Jebbar, coach du Sprint AFF.",
  lead: "Ingénieur et entrepreneur installé à Abidjan, Marouane Jebbar a fabriqué le premier drone made in Côte d'Ivoire. Il coache aujourd'hui des porteurs de projet avec le Sprint AFF.",
  published: "2026-12-27",
  updated: "2026-12-27",
  website: "https://marouanejebbar.com/",
  linkedin: "https://ci.linkedin.com/in/jebbar-marouane",
} as const;

type Step = { when: string; what: string };

/** Le360 (29 October 2019) dates his arrival "7 ans" earlier. */
export const PATH: Step[] = [
  { when: "Vers 2012", what: "Il arrive en Côte d'Ivoire." },
  {
    when: "Le déclic",
    what: "Le drone qui lui sert à filmer s'écrase. Il le répare lui-même, puis une société ivoirienne lui commande des drones et des prestations. Il crée son entreprise, Côte d'Ivoire Drone.",
  },
  { when: "La première année", what: "L'entreprise réalise 120 millions F de chiffre d'affaires." },
  {
    when: "Janvier 2019",
    what: "Côte d'Ivoire Drone entre dans le top 10 d'Africa4Future, le programme d'Airbus et de la GIZ, parmi 314 candidatures africaines.",
  },
  { when: "Juin 2019", what: "Il expose au Salon du Bourget, près de Paris." },
  {
    when: "Aujourd'hui",
    what: "Il dirige Wakama Edge Ventures, tient la direction technique de Wakama CI et préside la fondation Africa Drone Valley. Il est Ambassadeur de l'innovation auprès du ministère ivoirien chargé du numérique, et a livré à 100 % un projet financé par la Solana Foundation.",
  },
  { when: "Février 2027", what: "Il ouvre la Promo 01 du Sprint AFF : dix projets, quatre semaines." },
];

type Role = { name: string; role: string; what: string; url?: string; logo: { file: string; width: number; height: number; label?: string } };

export const ROLES: Role[] = [
  { name: "Wakama Edge Ventures", role: "Fondateur", what: "Groupe africain de technologie et d'innovation, États-Unis.", url: "https://wakamaedgeventures.com/fr", logo: { file: "wakama-edge-ventures.webp", width: 440, height: 126 } },
  { name: "Wakama CI", role: "CTO", what: "Satellite, capteurs et IA au service du crédit agricole, Côte d'Ivoire.", url: "https://wakama.farm/fr", logo: { file: "wakama.webp", width: 52, height: 54, label: "Wakama CI" } },
  { name: "Africa Drone Valley", role: "Président", what: "Fondation de formation et d'incubation aux métiers du drone et de la robotique.", url: "https://web.facebook.com/AfricaDroneValley", logo: { file: "africa-drone-valley.webp", width: 348, height: 256 } },
  { name: "AARDA", role: "Chairman", what: "African Aerospace and Remote Data Alliance, Francfort.", logo: { file: "aarda.svg", width: 4372, height: 1660 } },
  { name: "CI Drone", role: "Fondateur", what: "Fabrication de drones, cartographie, mines, agriculture et BTP.", logo: { file: "ci-drone.svg", width: 1574, height: 566 } },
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
  { label: "Marouane Jebbar, infatigable pionnier d'une industrie du drone en plein essor en Côte d'Ivoire, Sputnik Afrique, 20 août 2019", url: "https://fr.sputniknews.africa/20190820/marouane-jebbar-infatigable-pionnier-dune-industrie-du-drone-en-plein-essor-en-cote-divoire-1041956847.html" },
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

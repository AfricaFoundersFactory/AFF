import { SPRINT_COHORT } from "@/lib/sprint/config";
import { COMPANY } from "./company";
import { CREDENTIALS, FOUNDER, ROLES } from "./marouane";
import { LEGAL_UPDATED, type LegalPage } from "./legal";
import { STARTUP_OFFERS, STARTUP_QUESTIONS, STARTUPS, STARTUPS_PATH } from "./startups";
import { plain } from "./typography";
import type { Article, Question } from "./types";

/**
 * Structured data (schema.org) for search engines and AI assistants. It must
 * only repeat what a visitor can read on the same page.
 *
 * The home page is static HTML: `pnpm site:home` writes homeGraph() into
 * public/sprint/index.html, and lib/site/site.test.ts fails when the two no
 * longer match.
 */
export const SITE_URL = "https://africafoundersfactory.com";
export const HOME_URL = `${SITE_URL}/fr`;
export const CONTACT_EMAIL = "contact@africafoundersfactory.com";

/** Day the text of these pages last changed. Update by hand with the text, never at build time. */
export const HOME_UPDATED = "2026-12-27";

type Node = Record<string, unknown>;

const ORGANISATION_ID = `${SITE_URL}/#organisation`;
const WEBSITE_ID = `${SITE_URL}/#site`;
const COMPANY_ID = `${SITE_URL}/#societe`;
const FOUNDER_URL = `${SITE_URL}/fr/${FOUNDER.slug}`;
const FOUNDER_ID = `${FOUNDER_URL}#personne`;
const image = (file: string) => `${SITE_URL}/sprint/img/${file}`;

/** Countries of the registration form where a session at 21:00 GMT stays practical. */
const COUNTRIES = ["Côte d'Ivoire", "Sénégal", "Mali", "Burkina Faso", "Guinée", "Togo", "Bénin", "Niger", "Cameroun", "Gabon"];

export function organisation(): Node {
  return {
    "@type": "Organization",
    "@id": ORGANISATION_ID,
    name: "Africa Founders Factory",
    alternateName: "AFF",
    url: HOME_URL,
    logo: { "@type": "ImageObject", url: image("logo-512.png"), width: 512, height: 512 },
    image: image("partage.jpg"),
    email: CONTACT_EMAIL,
    description:
      "Coaching en ligne pour porteurs de projet et startups en Côte d'Ivoire et en Afrique de l'Ouest : clients, prix, vente et pitch.",
    disambiguatingDescription:
      "Programme de coaching créé en Côte d'Ivoire par Marouane Jebbar. Sans lien avec l'investisseur Founders Factory Africa, devenu 54 Collective en 2024.",
    founder: { "@id": FOUNDER_ID },
    parentOrganization: { "@type": "Corporation", "@id": COMPANY_ID, name: COMPANY.name, url: COMPANY.website },
    address: { "@type": "PostalAddress", addressLocality: "Abidjan", addressCountry: "CI" },
    areaServed: COUNTRIES.map((name) => ({ "@type": "Country", name })),
    knowsLanguage: "fr",
  };
}

/** Full identity of the company, only where the page prints it. */
export function company(): Node {
  return {
    "@type": "Corporation",
    "@id": COMPANY_ID,
    name: COMPANY.name,
    url: COMPANY.website,
    foundingDate: COMPANY.founded,
    identifier: { "@type": "PropertyValue", propertyID: "Wyoming Secretary of State", value: COMPANY.number },
    address: {
      "@type": "PostalAddress",
      streetAddress: COMPANY.street,
      addressLocality: COMPANY.city,
      addressRegion: COMPANY.state,
      postalCode: COMPANY.postalCode,
      addressCountry: COMPANY.countryCode,
    },
    email: CONTACT_EMAIL,
    brand: { "@id": ORGANISATION_ID },
  };
}

export function founder(): Node {
  return {
    "@type": "Person",
    "@id": FOUNDER_ID,
    name: FOUNDER.name,
    url: FOUNDER_URL,
    image: image("marouane.webp"),
    jobTitle: "Coach de startups et entrepreneur",
    description: FOUNDER.lead,
    homeLocation: { "@type": "Place", name: "Abidjan, Côte d'Ivoire" },
    worksFor: { "@id": ORGANISATION_ID },
    affiliation: ROLES.map(({ name, url }) => ({ "@type": "Organization", name, ...(url ? { url } : {}) })),
    award: [
      "Ambassadeur de l'innovation, ministère de la Transition Numérique et de l'Innovation Technologique, Côte d'Ivoire",
      "Top 10 d'Africa4Future 2019, programme d'Airbus et de la GIZ, parmi 314 candidatures",
      "Grant de la Solana Foundation",
    ],
    hasCredential: CREDENTIALS.filter((name) => name.includes("ISO")).map((name) => ({
      "@type": "EducationalOccupationalCredential",
      credentialCategory: "certification",
      name,
    })),
    knowsAbout: [
      "Coaching de startups",
      "Business model",
      "Vente",
      "Pitch investisseur",
      "Intelligence artificielle",
      "Robotique et drones",
      "Blockchain",
      "Actifs réels sur blockchain (RWA)",
    ],
    sameAs: [FOUNDER.website, FOUNDER.linkedin],
  };
}

export function website(): Node {
  return {
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    url: HOME_URL,
    name: "Africa Founders Factory",
    alternateName: "AFF",
    inLanguage: "fr",
    publisher: { "@id": ORGANISATION_ID },
  };
}

/** The Sprint and the cohort on sale. */
export function sprintCourse(): Node {
  const start = SPRINT_COHORT.startsAt.toISOString();
  return {
    "@type": "Course",
    "@id": `${HOME_URL}#sprint`,
    name: "Sprint AFF",
    description:
      "Quatre semaines de coaching en direct pour trouver ses clients, fixer son prix, vendre et défendre son projet devant un investisseur.",
    url: HOME_URL,
    inLanguage: "fr",
    provider: { "@id": ORGANISATION_ID },
    teaches: ["Trouver son vrai client", "Fixer son offre et son prix", "Vendre", "Défendre son projet devant un investisseur"],
    audience: { "@type": "Audience", audienceType: "Porteurs de projet, entrepreneurs et fondateurs de startup" },
    offers: {
      "@type": "Offer",
      category: "Paid",
      price: SPRINT_COHORT.priceXof,
      priceCurrency: "XOF",
      url: `${HOME_URL}#prix`,
      validThrough: start,
    },
    hasCourseInstance: {
      "@type": "CourseInstance",
      name: SPRINT_COHORT.name,
      courseMode: "Online",
      startDate: start.slice(0, 10),
      endDate: SPRINT_COHORT.lastDay,
      maximumAttendeeCapacity: SPRINT_COHORT.places,
      courseWorkload: "PT24H",
      instructor: { "@id": FOUNDER_ID },
      courseSchedule: {
        "@type": "Schedule",
        repeatFrequency: "Weekly",
        repeatCount: 4,
        byDay: ["https://schema.org/Monday", "https://schema.org/Thursday"],
        startTime: "21:00:00",
        endTime: "22:30:00",
        scheduleTimezone: "Africa/Abidjan",
        startDate: start.slice(0, 10),
        endDate: SPRINT_COHORT.lastDay,
      },
      location: { "@type": "VirtualLocation", name: "Google Meet", url: HOME_URL },
    },
  };
}

export function faqPage(url: string, questions: Question[]): Node {
  return {
    "@type": "FAQPage",
    "@id": `${url}#questions`,
    inLanguage: "fr",
    mainEntity: questions.map(({ q, a }) => ({
      "@type": "Question",
      name: q,
      acceptedAnswer: { "@type": "Answer", text: plain(a) },
    })),
  };
}

export function breadcrumb(steps: { name: string; path: string }[]): Node {
  return {
    "@type": "BreadcrumbList",
    itemListElement: [{ name: "Accueil", path: "/fr" }, ...steps].map((step, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: step.name,
      item: `${SITE_URL}${step.path}`,
    })),
  };
}

const graph = (nodes: Node[]) => ({ "@context": "https://schema.org", "@graph": nodes });

export function homeGraph(questions: Question[]) {
  return graph([organisation(), founder(), website(), sprintCourse(), faqPage(HOME_URL, questions)]);
}

export function articleGraph(article: Article, path: string, steps: { name: string; path: string }[]) {
  const url = `${SITE_URL}${path}`;
  return graph([
    {
      "@type": "Article",
      "@id": `${url}#article`,
      headline: article.heading,
      description: article.description,
      abstract: plain(article.summary),
      url,
      mainEntityOfPage: url,
      image: image("partage.jpg"),
      inLanguage: "fr",
      isAccessibleForFree: true,
      datePublished: article.published,
      dateModified: article.updated,
      author: { "@id": ORGANISATION_ID },
      publisher: { "@id": ORGANISATION_ID },
      isPartOf: { "@id": WEBSITE_ID },
      ...(article.sources ? { citation: article.sources.map((source) => source.url) } : {}),
    },
    organisation(),
    website(),
    faqPage(url, article.questions),
    breadcrumb(steps),
  ]);
}

export function founderGraph(questions: Question[], steps: { name: string; path: string }[]) {
  return graph([
    {
      "@type": "ProfilePage",
      "@id": `${FOUNDER_URL}#page`,
      url: FOUNDER_URL,
      name: FOUNDER.seoTitle,
      inLanguage: "fr",
      dateCreated: FOUNDER.published,
      dateModified: FOUNDER.updated,
      mainEntity: { "@id": FOUNDER_ID },
      isPartOf: { "@id": WEBSITE_ID },
    },
    founder(),
    organisation(),
    website(),
    faqPage(FOUNDER_URL, questions),
    breadcrumb(steps),
  ]);
}

export function legalGraph(page: LegalPage, path: string, steps: { name: string; path: string }[]) {
  const url = `${SITE_URL}${path}`;
  return graph([
    {
      "@type": "WebPage",
      "@id": `${url}#page`,
      url,
      name: page.seoTitle,
      description: page.description,
      inLanguage: "fr",
      dateModified: LEGAL_UPDATED,
      publisher: { "@id": ORGANISATION_ID },
      isPartOf: { "@id": WEBSITE_ID },
    },
    ...(page.slug === "cookies" ? [] : [company()]),
    organisation(),
    website(),
    breadcrumb(steps),
  ]);
}

/** /fr/startups: one service, two prices, both printed on the page. */
export function startupsGraph(steps: { name: string; path: string }[]) {
  const url = `${SITE_URL}${STARTUPS_PATH}`;
  return graph([
    {
      "@type": "Service",
      "@id": `${url}#programme`,
      name: "Programme Startup AFF",
      serviceType: "Coaching de startup et préparation à la levée de fonds",
      description: STARTUPS.description,
      url,
      provider: { "@id": ORGANISATION_ID },
      areaServed: COUNTRIES.map((name) => ({ "@type": "Country", name })),
      audience: { "@type": "BusinessAudience", name: "Startups qui ont déjà des clients" },
      offers: Object.values(STARTUP_OFFERS).map((offer) => ({
        "@type": "Offer",
        name: offer.name,
        description: offer.pitch,
        price: offer.priceXof,
        priceCurrency: "XOF",
        url,
      })),
    },
    organisation(),
    website(),
    faqPage(url, STARTUP_QUESTIONS),
    breadcrumb(steps),
  ]);
}

export function guidesGraph(guides: { heading: string; path: string }[], steps: { name: string; path: string }[]) {
  return graph([
    {
      "@type": "ItemList",
      name: "Guides pour lancer son projet",
      itemListElement: guides.map((guide, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: guide.heading,
        url: `${SITE_URL}${guide.path}`,
      })),
    },
    organisation(),
    website(),
    breadcrumb(steps),
  ]);
}

/** Text for a <script type="application/ld+json">: "<" is escaped so the text can never close the tag. */
export const toScript = (data: unknown) => JSON.stringify(data).replace(/</g, "\\u003c");

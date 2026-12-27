/**
 * The company behind Africa Founders Factory (owner decision, 27 December 2026).
 *
 * Facts copied from its certificate of incorporation (Wyoming Secretary of
 * State, 11 March 2025) and its 2026 annual report. All of them are in the
 * public register.
 *
 * This repository is public. Never add the EIN, tax access codes, personal
 * addresses or the names of the other officers.
 */
export const COMPANY = {
  name: "Wakama Edge Ventures Inc.",
  number: "2025-001632057",
  founded: "2025-03-11",
  street: "30 N Gould St Ste R",
  city: "Sheridan",
  state: "WY",
  postalCode: "82801",
  countryCode: "US",
  website: "https://wakamaedgeventures.com/fr",
} as const;

export const COMPANY_ADDRESS = `${COMPANY.street}, ${COMPANY.city}, ${COMPANY.state} ${COMPANY.postalCode}, États-Unis`;

/** Signature of every e-mail. */
export const COMPANY_SIGNATURE = `Africa Founders Factory, un produit de ${COMPANY.name}`;

/** Issuer printed on the quote. */
export const COMPANY_ISSUER = `${COMPANY.name}, pour Africa Founders Factory. Société du Wyoming (États-Unis), n° ${COMPANY.number}, ${COMPANY_ADDRESS}`;

/**
 * Ivorian law asks an online seller to show a telephone number (loi n° 2013-546,
 * article 5). The owner chooses it in Coolify: it never goes into this repository.
 */
export const legalPhone = (): string | null => process.env.AFF_LEGAL_PHONE?.trim() || null;

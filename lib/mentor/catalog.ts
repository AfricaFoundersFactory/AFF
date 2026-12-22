import type { EntitlementCode } from "@/types/domain";

/**
 * AFF Mentor commercial catalog — single source of truth for public offers,
 * prices and codes.
 *
 * Public catalog consists of EXACTLY six offers (`PUBLIC_OFFER_CODES`):
 *  1. AFF_SCORE_FREE        (Gratuit / Free)
 *  2. AFF_DIAGNOSTIC        (30 000 FCFA)
 *  3. DECISION_ROOM         (45 000 FCFA)
 *  4. BUSINESS_MODEL_SPRINT (59 000 FCFA)
 *  5. EXECUTIVE_ADVISORY    (Nous contacter / Contact us — "AFF Executive Advisor")
 *  6. AFF_EXPERT_PACK       (Nous contacter / Contact us — "AFF Expert Pack")
 *
 * Legacy entitlement codes (B2B_DEAL_READY, PITCH_READY, GRANT_READY,
 * PRODUCT_ARCH_REVIEW, INVESTOR_READY, DATA_ROOM_READY, FOUNDER_OS,
 * FUNDRAISING_READY) remain defined in `MENTOR_PACKS` with `publicOffer: false`
 * and `bookable: false` so existing user entitlements, historical payments
 * and admin views are never broken or deleted by a catalog update.
 */
export type PublicOfferCode =
  | "AFF_SCORE_FREE"
  | "AFF_DIAGNOSTIC"
  | "DECISION_ROOM"
  | "BUSINESS_MODEL_SPRINT"
  | "EXECUTIVE_ADVISORY"
  | "AFF_EXPERT_PACK";

export const PUBLIC_OFFER_CODES: readonly PublicOfferCode[] = [
  "AFF_SCORE_FREE",
  "AFF_DIAGNOSTIC",
  "DECISION_ROOM",
  "BUSINESS_MODEL_SPRINT",
  "EXECUTIVE_ADVISORY",
  "AFF_EXPERT_PACK",
] as const;

export type MentorPack = {
  code: EntitlementCode;
  priceXof: number | null;
  /** True for the 6 active public offers displayed on Home and /mentor. */
  publicOffer: boolean;
  /** Retained for future online payment checkout compatibility on fixed-price offers. */
  bookable: boolean;
  /** Internal mentor-time ceiling in hours for fixed-price sessions. */
  hoursBudgetMax: number | null;
};

export const MENTOR_PACKS: Record<EntitlementCode, MentorPack> = {
  AFF_SCORE_FREE: {
    code: "AFF_SCORE_FREE",
    priceXof: 0,
    publicOffer: true,
    bookable: false,
    hoursBudgetMax: 0,
  },
  AFF_DIAGNOSTIC: {
    code: "AFF_DIAGNOSTIC",
    priceXof: 30_000,
    publicOffer: true,
    bookable: true,
    hoursBudgetMax: 0.75,
  },
  DECISION_ROOM: {
    code: "DECISION_ROOM",
    priceXof: 45_000,
    publicOffer: true,
    bookable: true,
    hoursBudgetMax: 1,
  },
  BUSINESS_MODEL_SPRINT: {
    code: "BUSINESS_MODEL_SPRINT",
    priceXof: 59_000,
    publicOffer: true,
    bookable: true,
    hoursBudgetMax: 1.5,
  },
  EXECUTIVE_ADVISORY: {
    code: "EXECUTIVE_ADVISORY",
    priceXof: null,
    publicOffer: true,
    bookable: false,
    hoursBudgetMax: null,
  },
  AFF_EXPERT_PACK: {
    code: "AFF_EXPERT_PACK",
    priceXof: null,
    publicOffer: true,
    bookable: false,
    hoursBudgetMax: null,
  },
  // Legacy codes preserved for user data / entitlement integrity; consolidated publicly into AFF_EXPERT_PACK.
  B2B_DEAL_READY: { code: "B2B_DEAL_READY", priceXof: null, publicOffer: false, bookable: false, hoursBudgetMax: null },
  PITCH_READY: { code: "PITCH_READY", priceXof: null, publicOffer: false, bookable: false, hoursBudgetMax: null },
  GRANT_READY: { code: "GRANT_READY", priceXof: null, publicOffer: false, bookable: false, hoursBudgetMax: null },
  PRODUCT_ARCH_REVIEW: { code: "PRODUCT_ARCH_REVIEW", priceXof: null, publicOffer: false, bookable: false, hoursBudgetMax: null },
  INVESTOR_READY: { code: "INVESTOR_READY", priceXof: null, publicOffer: false, bookable: false, hoursBudgetMax: null },
  DATA_ROOM_READY: { code: "DATA_ROOM_READY", priceXof: null, publicOffer: false, bookable: false, hoursBudgetMax: null },
  FOUNDER_OS: { code: "FOUNDER_OS", priceXof: null, publicOffer: false, bookable: false, hoursBudgetMax: null },
  FUNDRAISING_READY: { code: "FUNDRAISING_READY", priceXof: null, publicOffer: false, bookable: false, hoursBudgetMax: null },
};

export const BOOKABLE_ENTITLEMENT_CODES = Object.values(MENTOR_PACKS)
  .filter((pack) => pack.bookable)
  .map((pack) => pack.code);

/**
 * Server-trusted display name per pack (no U+2014 em dashes).
 */
export const MENTOR_PACK_NAMES: Record<EntitlementCode, string> = {
  AFF_SCORE_FREE: "AFF Score",
  AFF_DIAGNOSTIC: "AFF Diagnostic",
  DECISION_ROOM: "AFF Decision Room",
  BUSINESS_MODEL_SPRINT: "AFF Business Model Sprint",
  EXECUTIVE_ADVISORY: "AFF Executive Advisor",
  AFF_EXPERT_PACK: "AFF Expert Pack",
  B2B_DEAL_READY: "AFF B2B Deal Ready",
  PITCH_READY: "AFF Pitch Ready",
  GRANT_READY: "AFF Grant Ready",
  PRODUCT_ARCH_REVIEW: "AFF Product & Architecture Review",
  INVESTOR_READY: "AFF Investor Ready Audit",
  DATA_ROOM_READY: "AFF Data Room Ready",
  FOUNDER_OS: "AFF Founder OS (30 jours)",
  FUNDRAISING_READY: "AFF Fundraising Ready Sprint",
};

export function getMentorPack(code: string): MentorPack | null {
  return (MENTOR_PACKS as Record<string, MentorPack>)[code] ?? null;
}

export function isPublicOfferCode(code: string): code is PublicOfferCode {
  return (PUBLIC_OFFER_CODES as readonly string[]).includes(code);
}

export function isBookableCode(code: string): code is EntitlementCode {
  const pack = getMentorPack(code);
  return Boolean(pack?.bookable);
}

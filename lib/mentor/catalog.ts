import type { EntitlementCode } from "@/types/domain";

/**
 * AFF Mentor commercial catalog — single source of truth for pack prices
 * and codes (mission §8). i18n (messages/*.json, namespace "mentor.packs")
 * supplies the human-facing name/body copy per code; this module supplies
 * everything that must be exact and server-trusted: the price actually
 * charged and checked against `payment.amount`, and the mentor-time budget
 * used to protect the mentor's time (mission §25).
 *
 * `priceXof: null` means the pack is not a one-off bookable purchase in
 * this flow — AFF_SCORE_FREE has no payment step, EXECUTIVE_ADVISORY is a
 * recurring monthly engagement handled as a sales conversation, not a
 * self-serve checkout.
 */
export type MentorPack = {
  code: EntitlementCode;
  priceXof: number | null;
  bookable: boolean;
  /** Internal mentor-time ceiling in hours, never shown prominently to the founder. */
  hoursBudgetMax: number | null;
  /** Which of the 4 public entry doors this pack is the representative pack for, if any. */
  door: "blocked" | "structure" | "fundraising" | "specific" | null;
};

export const MENTOR_PACKS: Record<EntitlementCode, MentorPack> = {
  AFF_SCORE_FREE: { code: "AFF_SCORE_FREE", priceXof: 0, bookable: false, hoursBudgetMax: 0, door: null },
  AFF_DIAGNOSTIC: { code: "AFF_DIAGNOSTIC", priceXof: 50_000, bookable: true, hoursBudgetMax: 1.5, door: "blocked" },
  DECISION_ROOM: { code: "DECISION_ROOM", priceXof: 75_000, bookable: true, hoursBudgetMax: 1.5, door: "specific" },
  BUSINESS_MODEL_SPRINT: { code: "BUSINESS_MODEL_SPRINT", priceXof: 125_000, bookable: true, hoursBudgetMax: 3, door: "specific" },
  B2B_DEAL_READY: { code: "B2B_DEAL_READY", priceXof: 150_000, bookable: true, hoursBudgetMax: 3, door: "specific" },
  PITCH_READY: { code: "PITCH_READY", priceXof: 150_000, bookable: true, hoursBudgetMax: 3, door: "specific" },
  GRANT_READY: { code: "GRANT_READY", priceXof: 175_000, bookable: true, hoursBudgetMax: 3, door: "specific" },
  PRODUCT_ARCH_REVIEW: { code: "PRODUCT_ARCH_REVIEW", priceXof: 175_000, bookable: true, hoursBudgetMax: 3, door: "specific" },
  INVESTOR_READY: { code: "INVESTOR_READY", priceXof: 175_000, bookable: true, hoursBudgetMax: 3, door: "fundraising" },
  DATA_ROOM_READY: { code: "DATA_ROOM_READY", priceXof: 200_000, bookable: true, hoursBudgetMax: 4, door: "specific" },
  FOUNDER_OS: { code: "FOUNDER_OS", priceXof: 300_000, bookable: true, hoursBudgetMax: 5, door: "structure" },
  FUNDRAISING_READY: { code: "FUNDRAISING_READY", priceXof: 450_000, bookable: true, hoursBudgetMax: 8, door: "fundraising" },
  EXECUTIVE_ADVISORY: { code: "EXECUTIVE_ADVISORY", priceXof: null, bookable: false, hoursBudgetMax: null, door: null },
};

export const BOOKABLE_ENTITLEMENT_CODES = Object.values(MENTOR_PACKS)
  .filter((pack) => pack.bookable)
  .map((pack) => pack.code);

/**
 * Server-trusted display name per pack, for contexts without access to the
 * i18n message tree (transactional emails, server logs, admin exports).
 * UI components should keep using "mentor.catalog[].name" from messages/*
 * — this exists only where next-intl's t() isn't available.
 */
export const MENTOR_PACK_NAMES: Record<EntitlementCode, string> = {
  AFF_SCORE_FREE: "AFF Score",
  AFF_DIAGNOSTIC: "AFF Diagnostic",
  DECISION_ROOM: "AFF Decision Room",
  BUSINESS_MODEL_SPRINT: "AFF Business Model Sprint",
  B2B_DEAL_READY: "AFF B2B Deal Ready",
  PITCH_READY: "AFF Pitch Ready",
  GRANT_READY: "AFF Grant Ready",
  PRODUCT_ARCH_REVIEW: "AFF Product & Architecture Review",
  INVESTOR_READY: "AFF Investor Ready Audit",
  DATA_ROOM_READY: "AFF Data Room Ready",
  FOUNDER_OS: "AFF Founder OS — 30 jours",
  FUNDRAISING_READY: "AFF Fundraising Ready Sprint",
  EXECUTIVE_ADVISORY: "AFF Executive Advisory",
};

export function getMentorPack(code: string): MentorPack | null {
  return (MENTOR_PACKS as Record<string, MentorPack>)[code] ?? null;
}

export function isBookableCode(code: string): code is EntitlementCode {
  const pack = getMentorPack(code);
  return Boolean(pack?.bookable);
}

/** Representative pack for each of the 4 public entry doors (mission §9). */
export const DOOR_REPRESENTATIVE_PACK: Record<"blocked" | "structure" | "fundraising", EntitlementCode> = {
  blocked: "AFF_DIAGNOSTIC",
  structure: "FOUNDER_OS",
  fundraising: "INVESTOR_READY",
};

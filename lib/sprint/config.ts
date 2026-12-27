import type { SprintPaymentMethod } from "@/db/schema";

/**
 * Sprint AFF: everything that changes from one cohort to the next.
 *
 * To open the next cohort, change SPRINT_COHORT here and the dates written in
 * public/sprint/index.html, then run `pnpm site:home`. Registrations of past
 * cohorts stay in the database.
 */

/** The Sprint page is the home page. Served from public/sprint by a rewrite in next.config.ts. */
export const SPRINT_PAGE_PATH = "/fr";

export const SPRINT_COHORT = {
  code: "01",
  name: "Promo 01",
  /** First session, Monday 1 February 2027, 21:00 GMT. Registrations close at that moment. */
  startsAt: new Date("2027-02-01T21:00:00Z"),
  dates: "du 1er au 28 février 2027",
  firstSession: "lundi 1er février 2027 à 21 h (GMT)",
  /** Last day, for the structured data read by search engines. */
  lastDay: "2027-02-28",
  nextCohortStart: "lundi 1er mars 2027",
  places: 10,
  minimum: 6,
  sessions: 8,
  priceXof: 50_000,
} as const;

/** Owner decision (26 December 2026): these three only. No card, no MTN, no aggregator. */
export const SPRINT_PAYMENT_METHODS: Record<SprintPaymentMethod, string> = {
  wave: "Wave",
  orange_money: "Orange Money",
  moov_money: "Moov Money",
};

export function isSprintPaymentMethod(value: unknown): value is SprintPaymentMethod {
  return typeof value === "string" && Object.hasOwn(SPRINT_PAYMENT_METHODS, value);
}

export const EMAIL_CODE = {
  ttlMinutes: 10,
  maxAttempts: 5,
  resendCooldownSeconds: 60,
  maxSends: 5,
} as const;

/** How long a voucher (and the matching quote) stays valid. */
export const VOUCHER_TTL_HOURS = 48;

export function formatXof(amount: number): string {
  return `${String(Math.trunc(amount)).replace(/\B(?=(\d{3})+(?!\d))/g, "\u00a0")}\u00a0F\u00a0CFA`;
}

/** "lundi 28 décembre à 19 h 05 (GMT)": the whole Sprint runs on Abidjan time. */
export function formatDeadline(date: Date): string {
  const day = new Intl.DateTimeFormat("fr-FR", {
    timeZone: "UTC",
    weekday: "long",
    day: "numeric",
    month: "long",
  })
    .format(date)
    .replace(/ 1 /, " 1er ");
  const hours = date.getUTCHours();
  const minutes = String(date.getUTCMinutes()).padStart(2, "0");
  return `${day} à ${hours}\u00a0h\u00a0${minutes} (GMT)`;
}

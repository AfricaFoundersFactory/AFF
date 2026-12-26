import { randomUUID } from "node:crypto";
import type { SprintPaymentMethod, SprintStatus } from "@/db/schema";
import { getPublicSiteBaseUrl } from "@/lib/services/newsletter";
import { isEmailConfigured } from "@/lib/email/gateway";
import {
  sendAdminNotificationEmail,
  sendSprintEmailCode,
  sendSprintPlaceConfirmed,
  sendSprintQuote,
} from "@/lib/email/send";
import {
  EMAIL_CODE,
  SPRINT_COHORT,
  SPRINT_PAYMENT_METHODS,
  VOUCHER_TTL_HOURS,
  formatDeadline,
  formatXof,
} from "./config";
import {
  emailCodeMatches,
  generateAccessToken,
  generateEmailCode,
  generateVoucherCode,
  hashAccessToken,
  hashEmailCode,
} from "./codes";
import type { SprintContact } from "./contact";
import { getSprintStore, isUniqueViolation, type SprintRegistration } from "./store";
import { buildSprintWhatsAppUrl } from "./whatsapp";

export type SprintError =
  | "closed"
  | "full"
  | "email_unavailable"
  | "email_failed"
  | "no_registration"
  | "already_registered"
  | "cooldown"
  | "too_many_codes"
  | "code_wrong"
  | "code_expired"
  | "code_locked"
  | "not_verified"
  | "canceled";

export type SprintView = {
  status: SprintStatus;
  firstName: string;
  lastName: string;
  country: string;
  phone: string;
  email: string;
  projectName: string | null;
  amountXof: number;
  paymentMethod: SprintPaymentMethod | null;
  voucherCode: string | null;
  voucherExpired: boolean;
  voucherDeadline: string | null;
  whatsappUrl: string | null;
  quoteEmailSent: boolean;
};

export type SprintResult =
  | { ok: true; view: SprintView; token?: string; debugCode?: string }
  | { ok: false; error: SprintError; retryAfterSeconds?: number };

const fail = (error: SprintError, retryAfterSeconds?: number): SprintResult => ({ ok: false, error, retryAfterSeconds });

/** In development without Resend, the demo gateway stands in. In production, never pretend an e-mail left. */
const canSendEmail = () => isEmailConfigured() || process.env.NODE_ENV !== "production";
const debug = (code: string) => (process.env.NODE_ENV === "production" ? {} : { debugCode: code });

function toView(row: SprintRegistration, now = new Date()): SprintView {
  const voucherExpired =
    row.status === "awaiting_payment" && Boolean(row.voucherExpiresAt && row.voucherExpiresAt <= now);
  return {
    status: row.status,
    firstName: row.firstName,
    lastName: row.lastName,
    country: row.country,
    phone: row.phone,
    email: row.email,
    projectName: row.projectName,
    amountXof: row.amountXof,
    paymentMethod: row.paymentMethod,
    voucherCode: row.voucherCode,
    voucherExpired,
    voucherDeadline: row.voucherExpiresAt ? formatDeadline(row.voucherExpiresAt) : null,
    whatsappUrl:
      row.voucherCode && row.paymentMethod && row.status === "awaiting_payment" && !voucherExpired
        ? buildSprintWhatsAppUrl({
            voucherCode: row.voucherCode,
            firstName: row.firstName,
            lastName: row.lastName,
            amountXof: row.amountXof,
            paymentMethod: row.paymentMethod,
          })
        : null,
    quoteEmailSent: row.quoteEmailSent,
  };
}

export async function getCohortStatus(now = new Date()) {
  const paid = await getSprintStore().countPaid(SPRINT_COHORT.code);
  return {
    places: SPRINT_COHORT.places,
    paid,
    open: now < SPRINT_COHORT.startsAt && paid < SPRINT_COHORT.places,
    closedBecause: now >= SPRINT_COHORT.startsAt ? "closed" : paid >= SPRINT_COHORT.places ? "full" : null,
    nextCohortStart: SPRINT_COHORT.nextCohortStart,
  } as const;
}

async function findByToken(token: string | null | undefined): Promise<SprintRegistration | null> {
  if (!token) return null;
  const row = await getSprintStore().byTokenHash(hashAccessToken(token));
  return row && row.cohort === SPRINT_COHORT.code && row.status !== "canceled" ? row : null;
}

export async function getMyRegistration(token: string | null | undefined): Promise<SprintView | null> {
  const row = await findByToken(token);
  return row ? toView(row) : null;
}

async function sendCode(row: SprintRegistration, now: Date): Promise<SprintResult> {
  const store = getSprintStore();
  const code = generateEmailCode();
  const updated = await store.update(row.id, {
    emailCodeHash: hashEmailCode(row.id, code),
    emailCodeExpiresAt: new Date(now.getTime() + EMAIL_CODE.ttlMinutes * 60_000),
    emailCodeAttempts: 0,
    emailCodeSends: row.emailCodeSends + 1,
    emailCodeSentAt: now,
  });
  const sent = await sendSprintEmailCode(row.email, { firstName: row.firstName, code }).catch(() => ({ ok: false }));
  if (!sent.ok) return fail("email_failed");
  return { ok: true, view: toView(updated ?? row, now), ...debug(code) };
}

/** Step 1: contact details. Creates the registration, or corrects the one this browser already started. */
export async function register(
  contact: SprintContact,
  currentToken: string | null | undefined,
  now = new Date(),
): Promise<SprintResult> {
  const cohort = await getCohortStatus(now);
  if (cohort.closedBecause) return fail(cohort.closedBecause);
  if (!canSendEmail()) return fail("email_unavailable");

  const store = getSprintStore();
  const current = await findByToken(currentToken);
  if (current && (current.status === "awaiting_payment" || current.status === "paid")) {
    return fail("already_registered");
  }

  if (current) {
    const sameEmail = current.email === contact.email;
    const updated = await store.update(current.id, {
      ...contact,
      ...(sameEmail ? {} : { status: "email_pending" as const, emailVerifiedAt: null }),
    });
    if (!updated) return fail("no_registration");
    if (updated.status === "email_verified") return { ok: true, view: toView(updated, now) };
    const wait = cooldownLeft(updated, now);
    // Same address and a code that just left: keep it instead of sending a second one.
    if (sameEmail && wait > 0 && updated.emailCodeHash) return { ok: true, view: toView(updated, now) };
    if (updated.emailCodeSends >= EMAIL_CODE.maxSends) return fail("too_many_codes");
    return sendCode(updated, now);
  }

  const token = generateAccessToken();
  const row: SprintRegistration = {
    id: randomUUID(),
    accessTokenHash: hashAccessToken(token),
    cohort: SPRINT_COHORT.code,
    status: "email_pending",
    ...contact,
    emailCodeHash: null,
    emailCodeExpiresAt: null,
    emailCodeAttempts: 0,
    emailCodeSends: 0,
    emailCodeSentAt: null,
    emailVerifiedAt: null,
    amountXof: SPRINT_COHORT.priceXof,
    paymentMethod: null,
    voucherCode: null,
    voucherIssuedAt: null,
    voucherExpiresAt: null,
    quoteEmailSent: false,
    ownerNotified: false,
    paidAt: null,
    paidConfirmedBy: null,
    confirmationEmailSent: false,
    canceledAt: null,
    createdAt: now,
    updatedAt: now,
  };
  await store.insert(row);
  const result = await sendCode(row, now);
  if (!result.ok) {
    await store.remove(row.id);
    return result;
  }
  return { ...result, token };
}

function cooldownLeft(row: SprintRegistration, now: Date): number {
  if (!row.emailCodeSentAt) return 0;
  const elapsed = (now.getTime() - row.emailCodeSentAt.getTime()) / 1000;
  return Math.max(0, Math.ceil(EMAIL_CODE.resendCooldownSeconds - elapsed));
}

export async function resendCode(token: string | null | undefined, now = new Date()): Promise<SprintResult> {
  const row = await findByToken(token);
  if (!row) return fail("no_registration");
  if (row.status !== "email_pending") return { ok: true, view: toView(row, now) };
  if (row.emailCodeSends >= EMAIL_CODE.maxSends) return fail("too_many_codes");
  const wait = cooldownLeft(row, now);
  if (wait > 0) return fail("cooldown", wait);
  if (!canSendEmail()) return fail("email_unavailable");
  return sendCode(row, now);
}

/** Step 2: the six digits received by e-mail. */
export async function verifyCode(
  token: string | null | undefined,
  rawCode: string,
  now = new Date(),
): Promise<SprintResult> {
  const store = getSprintStore();
  const row = await findByToken(token);
  if (!row) return fail("no_registration");
  if (row.status !== "email_pending") return { ok: true, view: toView(row, now) };

  const code = rawCode.replace(/\D/g, "");
  if (!row.emailCodeHash || !row.emailCodeExpiresAt || row.emailCodeExpiresAt <= now) return fail("code_expired");
  if (code.length !== 6) return fail("code_wrong");
  if (!(await store.countCodeAttempt(row.id, EMAIL_CODE.maxAttempts))) return fail("code_locked");
  if (!emailCodeMatches(row.id, code, row.emailCodeHash)) {
    return fail(row.emailCodeAttempts + 1 >= EMAIL_CODE.maxAttempts ? "code_locked" : "code_wrong");
  }

  // Same person, second visit (new phone, cleared browser): resume the existing registration, never create two.
  const existing = await store.otherVerified(row);
  if (existing) {
    await store.remove(row.id);
    const keep =
      existing.status === "email_verified"
        ? {
            firstName: row.firstName,
            lastName: row.lastName,
            country: row.country,
            phone: row.phone,
            projectName: row.projectName ?? existing.projectName,
            scoreAnswers: row.scoreAnswers ?? existing.scoreAnswers,
          }
        : {};
    const resumed = await store.update(existing.id, { ...keep, accessTokenHash: row.accessTokenHash });
    return resumed ? { ok: true, view: toView(resumed, now) } : fail("no_registration");
  }

  const verified = await store.update(row.id, {
    status: "email_verified",
    emailVerifiedAt: now,
    emailCodeHash: null,
    emailCodeExpiresAt: null,
  });
  return verified ? { ok: true, view: toView(verified, now) } : fail("no_registration");
}

async function issueVoucher(row: SprintRegistration, method: SprintPaymentMethod, now: Date) {
  const store = getSprintStore();
  for (let attempt = 0; attempt < 5; attempt += 1) {
    try {
      return await store.update(row.id, {
        status: "awaiting_payment",
        paymentMethod: method,
        voucherCode: generateVoucherCode(row.cohort),
        voucherIssuedAt: now,
        voucherExpiresAt: new Date(now.getTime() + VOUCHER_TTL_HOURS * 3_600_000),
        quoteEmailSent: false,
        ownerNotified: false,
      });
    } catch (error) {
      if (!isUniqueViolation(error)) throw error;
    }
  }
  throw new Error("Could not generate a unique Sprint voucher after 5 attempts.");
}

/** Sends the quote to the visitor and the payment request to the owner. Failures are recorded, never hidden. */
async function announcePaymentRequest(row: SprintRegistration, changedMethod: boolean): Promise<SprintRegistration> {
  const method = SPRINT_PAYMENT_METHODS[row.paymentMethod!];
  const [quote, owner] = await Promise.all([
    sendSprintQuote(row.email, {
      firstName: row.firstName,
      lastName: row.lastName,
      phone: row.phone,
      email: row.email,
      voucherCode: row.voucherCode!,
      amountXof: row.amountXof,
      methodLabel: method,
      issuedAt: row.voucherIssuedAt!,
      deadline: formatDeadline(row.voucherExpiresAt!),
      whatsappUrl: toView(row).whatsappUrl,
    }).catch(() => ({ ok: false })),
    sendAdminNotificationEmail({
      title: `${changedMethod ? "Moyen de paiement changé" : "Demande de paiement"} ${row.voucherCode} : ${row.firstName} ${row.lastName}, ${formatXof(row.amountXof)} par ${method}`,
      detail: [
        `Sprint AFF, ${SPRINT_COHORT.name}`,
        `Code : ${row.voucherCode}`,
        `Montant attendu : ${formatXof(row.amountXof)} par ${method}`,
        `Nom : ${row.firstName} ${row.lastName}`,
        `Téléphone : ${row.phone}`,
        `E-mail vérifié : ${row.email}`,
        `Projet : ${row.projectName ?? "non précisé"}`,
        `Code valable jusqu'au ${formatDeadline(row.voucherExpiresAt!)}`,
        "",
        "Quand le dépôt est arrivé sur ton compte, clique sur « Paiement reçu » ici :",
        `${getPublicSiteBaseUrl()}/fr/admin/sprint`,
      ].join("\n"),
      replyTo: row.email,
    }).catch(() => ({ ok: false })),
  ]);
  return (
    (await getSprintStore().update(row.id, { quoteEmailSent: quote.ok, ownerNotified: owner.ok })) ?? row
  );
}

/** Step 3: payment method and commitment. Issues the voucher, or returns the one already issued. */
export async function requestPayment(
  token: string | null | undefined,
  method: SprintPaymentMethod,
  now = new Date(),
): Promise<SprintResult> {
  const row = await findByToken(token);
  if (!row) return fail("no_registration");
  if (row.status === "paid") return { ok: true, view: toView(row, now) };
  if (row.status !== "email_verified" && row.status !== "awaiting_payment") return fail("not_verified");

  const cohort = await getCohortStatus(now);
  if (cohort.closedBecause) return fail(cohort.closedBecause);

  const live = row.status === "awaiting_payment" && !toView(row, now).voucherExpired;
  if (live && row.paymentMethod === method) return { ok: true, view: toView(row, now) };

  const updated = live
    ? await getSprintStore().update(row.id, { paymentMethod: method })
    : await issueVoucher(row, method, now);
  if (!updated) return fail("no_registration");
  return { ok: true, view: toView(await announcePaymentRequest(updated, live), now) };
}

// ---------------------------------------------------------------------------
// Owner side. Every caller must have checked super_admin first.
// ---------------------------------------------------------------------------

export async function listRegistrations(cohort: string = SPRINT_COHORT.code): Promise<SprintRegistration[]> {
  return getSprintStore().list(cohort);
}

/** Numbers for the owner's console home. Places are those of the current cohort, revenue covers all of them. */
export async function getSprintOverview() {
  const store = getSprintStore();
  const [rows, revenueXof] = await Promise.all([store.list(SPRINT_COHORT.code), store.sumPaid()]);
  return {
    awaiting: rows.filter((r) => r.status === "awaiting_payment").length,
    paid: rows.filter((r) => r.status === "paid").length,
    revenueXof,
  };
}

export type OwnerResult = { ok: true; row: SprintRegistration } | { ok: false; error: "full" | "not_awaiting" };

export async function confirmPayment(id: string, adminUserId: string, now = new Date()): Promise<OwnerResult> {
  const store = getSprintStore();
  const paid = await store.markPaid(id, { places: SPRINT_COHORT.places, by: adminUserId, at: now });
  if (typeof paid === "string") return { ok: false, error: paid };

  const sent = await sendSprintPlaceConfirmed(paid.email, {
    firstName: paid.firstName,
    voucherCode: paid.voucherCode ?? "",
    amountXof: paid.amountXof,
    methodLabel: paid.paymentMethod ? SPRINT_PAYMENT_METHODS[paid.paymentMethod] : "",
  }).catch(() => ({ ok: false }));
  return { ok: true, row: (await store.update(id, { confirmationEmailSent: sent.ok })) ?? paid };
}

export async function cancelRegistration(id: string, now = new Date()): Promise<OwnerResult> {
  const store = getSprintStore();
  const row = await store.byId(id);
  if (!row || row.status === "paid" || row.status === "canceled") return { ok: false, error: "not_awaiting" };
  const canceled = await store.update(id, { status: "canceled", canceledAt: now });
  return canceled ? { ok: true, row: canceled } : { ok: false, error: "not_awaiting" };
}

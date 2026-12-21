import { createHash, randomBytes, randomUUID } from "node:crypto";
import { eq, sql } from "drizzle-orm";
import { getDb, isDatabaseConfigured } from "@/db/client";
import { newsletterSubscription, type NewsletterStatus } from "@/db/schema";
import { isEmailConfigured } from "@/lib/email/gateway";
import { sendAdminNotificationEmail, sendNewsletterConfirmationEmail } from "@/lib/email/send";

export type NewsletterLocale = "fr" | "en";

export type NewsletterRecord = {
  id: string;
  email: string;
  locale: NewsletterLocale;
  status: NewsletterStatus;
  consentVersion: string;
  confirmTokenHash: string | null;
  unsubscribeTokenHash: string;
  consentedAt: string;
  confirmedAt: string | null;
  unsubscribedAt: string | null;
};

export type SubscribeNewsletterResult =
  | {
      ok: true;
      status: NewsletterStatus;
      confirmationEmailSent: boolean;
      /** Exposed in non-production / tests only to verify token flows deterministically. */
      _debugTokens?: { confirmToken: string; unsubscribeToken: string };
    }
  | {
      ok: false;
      error: "invalid_email" | "consent_required";
    };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const CONSENT_VERSION = "2026-12";

const memoryStore = new Map<string, NewsletterRecord>();
let tableEnsured = false;

function hashToken(token: string): string {
  return createHash("sha256").update(`aff-nl-token:${token}`).digest("hex");
}

function generateRawToken(): string {
  return randomBytes(24).toString("base64url");
}

export function getPublicSiteBaseUrl(): string {
  const configured =
    process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
    process.env.BETTER_AUTH_URL?.trim() ||
    "https://africafoundersfactory.com";
  return configured.replace(/\/+$/, "");
}

async function ensureNewsletterTable(): Promise<void> {
  if (tableEnsured || !isDatabaseConfigured()) return;
  const db = getDb();
  await db.execute(
    sql.raw(`
      CREATE TABLE IF NOT EXISTS "newsletter_subscription" (
        "id" text PRIMARY KEY NOT NULL,
        "email" text NOT NULL,
        "locale" text DEFAULT 'fr' NOT NULL,
        "status" text DEFAULT 'pending' NOT NULL,
        "consent_version" text DEFAULT '2026-12' NOT NULL,
        "confirm_token_hash" text,
        "unsubscribe_token_hash" text NOT NULL,
        "consented_at" timestamp DEFAULT now() NOT NULL,
        "confirmed_at" timestamp,
        "unsubscribed_at" timestamp,
        "created_at" timestamp DEFAULT now() NOT NULL,
        "updated_at" timestamp DEFAULT now() NOT NULL
      );
      CREATE UNIQUE INDEX IF NOT EXISTS "newsletter_subscription_email_unique"
        ON "newsletter_subscription" USING btree ("email");
    `),
  );
  tableEnsured = true;
}

export async function subscribeToNewsletter(args: {
  email: string;
  locale: NewsletterLocale;
  consent: boolean;
}): Promise<SubscribeNewsletterResult> {
  const normalizedEmail = args.email.trim().toLowerCase();
  if (!normalizedEmail || normalizedEmail.length > 254 || !EMAIL_RE.test(normalizedEmail)) {
    return { ok: false, error: "invalid_email" };
  }
  if (!args.consent) {
    return { ok: false, error: "consent_required" };
  }

  const locale: NewsletterLocale = args.locale === "en" ? "en" : "fr";
  const confirmToken = generateRawToken();
  const unsubscribeToken = generateRawToken();
  const confirmTokenHash = hashToken(confirmToken);
  const unsubscribeTokenHash = hashToken(unsubscribeToken);
  const now = new Date();
  const nowIso = now.toISOString();

  let resultingStatus: NewsletterStatus = "pending";

  if (!isDatabaseConfigured()) {
    const existing = memoryStore.get(normalizedEmail);
    if (existing && existing.status === "confirmed") {
      resultingStatus = "confirmed";
    } else {
      memoryStore.set(normalizedEmail, {
        id: existing?.id ?? randomUUID(),
        email: normalizedEmail,
        locale,
        status: "pending",
        consentVersion: CONSENT_VERSION,
        confirmTokenHash,
        unsubscribeTokenHash,
        consentedAt: nowIso,
        confirmedAt: null,
        unsubscribedAt: null,
      });
    }
  } else {
    await ensureNewsletterTable();
    const db = getDb();
    const rows = await db
      .select()
      .from(newsletterSubscription)
      .where(eq(newsletterSubscription.email, normalizedEmail))
      .limit(1);
    const existing = rows[0];

    if (existing && existing.status === "confirmed") {
      resultingStatus = "confirmed";
    } else if (existing) {
      await db
        .update(newsletterSubscription)
        .set({
          locale,
          status: "pending",
          consentVersion: CONSENT_VERSION,
          confirmTokenHash,
          unsubscribeTokenHash,
          consentedAt: now,
          unsubscribedAt: null,
          updatedAt: now,
        })
        .where(eq(newsletterSubscription.id, existing.id));
    } else {
      await db.insert(newsletterSubscription).values({
        id: randomUUID(),
        email: normalizedEmail,
        locale,
        status: "pending",
        consentVersion: CONSENT_VERSION,
        confirmTokenHash,
        unsubscribeTokenHash,
        consentedAt: now,
        updatedAt: now,
      });
    }
  }

  let confirmationEmailSent = false;
  if (resultingStatus === "pending") {
    const baseUrl = getPublicSiteBaseUrl();
    const confirmUrl = `${baseUrl}/${locale}/newsletter/confirm?token=${encodeURIComponent(confirmToken)}`;
    const unsubscribeUrl = `${baseUrl}/${locale}/newsletter/unsubscribe?token=${encodeURIComponent(unsubscribeToken)}`;

    // Only dispatch external confirmation email when Resend is genuinely configured
    // (or in non-production demo mode for automated tests).
    if (isEmailConfigured() || process.env.NODE_ENV !== "production") {
      try {
        const res = await sendNewsletterConfirmationEmail(normalizedEmail, locale, {
          confirmUrl,
          unsubscribeUrl,
        });
        confirmationEmailSent = res.ok && isEmailConfigured();
      } catch (err) {
        console.error("[newsletter] confirmation email failed", err);
      }
    }

    try {
      await sendAdminNotificationEmail({
        title: "Nouvelle inscription Newsletter AFF",
        detail: `Email: ${normalizedEmail}\nLangue: ${locale}\nStatut: ${resultingStatus}`,
      });
    } catch {
      // Best-effort owner notification
    }
  }

  return {
    ok: true,
    status: resultingStatus,
    confirmationEmailSent,
    ...(process.env.NODE_ENV !== "production"
      ? { _debugTokens: { confirmToken, unsubscribeToken } }
      : {}),
  };
}

export async function confirmNewsletterSubscription(
  rawToken: string,
): Promise<{ ok: boolean; status?: "confirmed" | "invalid_token" }> {
  const cleaned = rawToken.trim();
  if (!cleaned) return { ok: false, status: "invalid_token" };
  const targetHash = hashToken(cleaned);

  if (!isDatabaseConfigured()) {
    for (const [email, rec] of memoryStore) {
      if (rec.confirmTokenHash === targetHash) {
        memoryStore.set(email, {
          ...rec,
          status: "confirmed",
          confirmTokenHash: null,
          confirmedAt: new Date().toISOString(),
        });
        return { ok: true, status: "confirmed" };
      }
    }
    return { ok: false, status: "invalid_token" };
  }

  await ensureNewsletterTable();
  const db = getDb();
  const rows = await db
    .select()
    .from(newsletterSubscription)
    .where(eq(newsletterSubscription.confirmTokenHash, targetHash))
    .limit(1);
  const match = rows[0];
  if (!match) {
    return { ok: false, status: "invalid_token" };
  }

  const now = new Date();
  await db
    .update(newsletterSubscription)
    .set({
      status: "confirmed",
      confirmTokenHash: null,
      confirmedAt: now,
      unsubscribedAt: null,
      updatedAt: now,
    })
    .where(eq(newsletterSubscription.id, match.id));

  return { ok: true, status: "confirmed" };
}

export async function unsubscribeNewsletterByToken(
  rawToken: string,
): Promise<{ ok: boolean }> {
  const cleaned = rawToken.trim();
  if (!cleaned) return { ok: false };
  const targetHash = hashToken(cleaned);

  if (!isDatabaseConfigured()) {
    for (const [email, rec] of memoryStore) {
      if (rec.unsubscribeTokenHash === targetHash) {
        memoryStore.set(email, {
          ...rec,
          status: "unsubscribed",
          confirmTokenHash: null,
          unsubscribedAt: new Date().toISOString(),
        });
        return { ok: true };
      }
    }
    return { ok: false };
  }

  await ensureNewsletterTable();
  const db = getDb();
  const rows = await db
    .select()
    .from(newsletterSubscription)
    .where(eq(newsletterSubscription.unsubscribeTokenHash, targetHash))
    .limit(1);
  const match = rows[0];
  if (!match) return { ok: false };

  const now = new Date();
  await db
    .update(newsletterSubscription)
    .set({
      status: "unsubscribed",
      confirmTokenHash: null,
      unsubscribedAt: now,
      updatedAt: now,
    })
    .where(eq(newsletterSubscription.id, match.id));

  return { ok: true };
}

/**
 * Unsubscribes an email address directly without revealing whether that
 * address existed in the subscriber database.
 */
export async function unsubscribeNewsletterByEmail(
  rawEmail: string,
): Promise<{ ok: boolean; error?: "invalid_email" }> {
  const normalizedEmail = rawEmail.trim().toLowerCase();
  if (!normalizedEmail || !EMAIL_RE.test(normalizedEmail)) {
    return { ok: false, error: "invalid_email" };
  }

  if (!isDatabaseConfigured()) {
    const existing = memoryStore.get(normalizedEmail);
    if (existing) {
      memoryStore.set(normalizedEmail, {
        ...existing,
        status: "unsubscribed",
        confirmTokenHash: null,
        unsubscribedAt: new Date().toISOString(),
      });
    }
    return { ok: true };
  }

  await ensureNewsletterTable();
  const db = getDb();
  const now = new Date();
  await db
    .update(newsletterSubscription)
    .set({
      status: "unsubscribed",
      confirmTokenHash: null,
      unsubscribedAt: now,
      updatedAt: now,
    })
    .where(eq(newsletterSubscription.email, normalizedEmail));

  return { ok: true };
}

export function __getMemoryNewsletterRecordForTests(email: string): NewsletterRecord | undefined {
  return memoryStore.get(email.trim().toLowerCase());
}

export function __resetMemoryNewsletterForTests(): void {
  memoryStore.clear();
}

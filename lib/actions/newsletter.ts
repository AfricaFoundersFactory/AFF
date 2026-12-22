"use server";

import { headers } from "next/headers";
import {
  checkRateLimit,
  hashClientIdentifier,
  isHoneypotFilled,
} from "@/lib/security/rate-limit";
import {
  subscribeToNewsletter,
  unsubscribeNewsletterByEmail,
  type NewsletterLocale,
} from "@/lib/services/newsletter";

export type NewsletterActionResult =
  | {
      ok: true;
      status: "pending" | "confirmed" | "unsubscribed";
      confirmationEmailSent: boolean;
    }
  | {
      ok: false;
      error: "invalid_email" | "consent_required" | "rate_limited" | "server_error";
    };

async function getClientRateLimitKey(): Promise<string> {
  try {
    const hdrs = await headers();
    const forwarded = hdrs.get("x-forwarded-for") ?? hdrs.get("x-real-ip") ?? "local";
    return hashClientIdentifier(forwarded);
  } catch {
    return hashClientIdentifier("local");
  }
}

export async function subscribeNewsletterAction(payload: {
  email: string;
  locale: NewsletterLocale;
  consent: boolean;
  honeypot?: string;
}): Promise<NewsletterActionResult> {
  if (isHoneypotFilled(payload.honeypot)) {
    // Silent drop for bots so automated scrapers do not probe further.
    return { ok: true, status: "pending", confirmationEmailSent: false };
  }

  const clientKey = await getClientRateLimitKey();
  const limit = checkRateLimit({
    bucket: "newsletter-subscribe",
    key: clientKey,
    limit: 5,
    windowMs: 10 * 60 * 1000,
  });

  if (!limit.allowed) {
    return { ok: false, error: "rate_limited" };
  }

  try {
    const res = await subscribeToNewsletter({
      email: payload.email,
      locale: payload.locale,
      consent: payload.consent,
    });
    if (!res.ok) {
      return { ok: false, error: res.error };
    }
    return {
      ok: true,
      status: res.status,
      confirmationEmailSent: res.confirmationEmailSent,
    };
  } catch (err) {
    console.error("[newsletter-action] subscribe failed", err);
    return { ok: false, error: "server_error" };
  }
}

export async function unsubscribeNewsletterAction(payload: {
  email: string;
  honeypot?: string;
}): Promise<{ ok: boolean; error?: "invalid_email" | "rate_limited" | "server_error" }> {
  if (isHoneypotFilled(payload.honeypot)) {
    return { ok: true };
  }

  const clientKey = await getClientRateLimitKey();
  const limit = checkRateLimit({
    bucket: "newsletter-unsubscribe",
    key: clientKey,
    limit: 5,
    windowMs: 10 * 60 * 1000,
  });

  if (!limit.allowed) {
    return { ok: false, error: "rate_limited" };
  }

  try {
    return await unsubscribeNewsletterByEmail(payload.email);
  } catch (err) {
    console.error("[newsletter-action] unsubscribe failed", err);
    return { ok: false, error: "server_error" };
  }
}

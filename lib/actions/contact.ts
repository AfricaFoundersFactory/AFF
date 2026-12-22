"use server";

import { headers } from "next/headers";
import {
  checkRateLimit,
  hashClientIdentifier,
  isHoneypotFilled,
} from "@/lib/security/rate-limit";
import { recordPublicSubmission } from "@/lib/services/public-submissions";

export type ContactFormPayload = {
  name: string;
  email: string;
  organization: string;
  subject: string;
  message: string;
  consent: boolean;
  honeypot?: string;
};

export type ContactResult =
  | { ok: true; emailDelivered: boolean }
  | { ok: false; error: "validation" | "rate_limited" | "send_failed" };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function validate(payload: ContactFormPayload): boolean {
  return Boolean(
    payload.name.trim() &&
      payload.email.trim() &&
      EMAIL_RE.test(payload.email.trim()) &&
      payload.subject.trim() &&
      payload.message.trim() &&
      payload.consent,
  );
}

async function getClientKey(): Promise<string> {
  try {
    const hdrs = await headers();
    const raw = hdrs.get("x-forwarded-for") ?? hdrs.get("x-real-ip") ?? "local";
    return hashClientIdentifier(raw);
  } catch {
    return hashClientIdentifier("local");
  }
}

export async function submitContactForm(
  payload: ContactFormPayload,
): Promise<ContactResult> {
  if (isHoneypotFilled(payload.honeypot)) {
    return { ok: true, emailDelivered: false };
  }

  if (!validate(payload)) {
    return { ok: false, error: "validation" };
  }

  const clientKey = await getClientKey();
  const limit = checkRateLimit({
    bucket: "contact-form",
    key: clientKey,
    limit: 5,
    windowMs: 10 * 60 * 1000,
  });

  if (!limit.allowed) {
    return { ok: false, error: "rate_limited" };
  }

  try {
    const cleaned = {
      name: payload.name.trim(),
      email: payload.email.trim(),
      organization: payload.organization.trim() || "-",
      subject: payload.subject.trim(),
      message: payload.message.trim(),
      consent: true,
    };

    const recorded = await recordPublicSubmission({
      kind: "contact",
      email: cleaned.email,
      payload: cleaned,
      notificationTitle: `Nouveau contact AFF : ${cleaned.subject}`,
    });

    return { ok: true, emailDelivered: recorded.emailDelivered };
  } catch (error) {
    console.error("[contact] submission failed", error);
    return { ok: false, error: "send_failed" };
  }
}

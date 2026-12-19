"use server";

import { sendAdminNotificationEmail } from "@/lib/email/send";

export type ContactFormPayload = {
  name: string;
  email: string;
  organization: string;
  subject: string;
  message: string;
  consent: boolean;
};

export type ContactResult =
  | { ok: true }
  | { ok: false; error: "validation" | "not_configured" | "send_failed" };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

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

export async function submitContactForm(
  payload: ContactFormPayload,
): Promise<ContactResult> {
  if (!validate(payload)) {
    return { ok: false, error: "validation" };
  }

  const result = await sendAdminNotificationEmail({
    title: `Nouveau contact AFF — ${payload.subject.trim()}`,
    detail: [
      `Nom: ${payload.name.trim()}`,
      `Email: ${payload.email.trim()}`,
      `Organisation: ${payload.organization.trim() || "—"}`,
      `Sujet: ${payload.subject.trim()}`,
      "",
      payload.message.trim(),
    ].join("\n"),
  });

  if (!result.ok) {
    console.error("[contact] notification failed", result.error);
    return { ok: false, error: "send_failed" };
  }

  return { ok: true };
}

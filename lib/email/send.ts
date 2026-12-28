import { getEmailGateway, isEmailConfigured } from "./gateway";
import * as templates from "./templates";
import * as sprintTemplates from "./sprint-templates";
import { getPublicContactEmail } from "@/lib/mentor/whatsapp";

type Locale = "fr" | "en";

async function dispatch(
  to: string,
  rendered: { subject: string; html: string; text: string },
  replyTo?: string,
) {
  const gateway = await getEmailGateway();
  return gateway.send({ to, ...rendered, ...(replyTo ? { replyTo } : {}) });
}

export async function sendSignupConfirmationEmail(to: string, locale: Locale, firstName: string) {
  return dispatch(to, templates.signupConfirmationTemplate(locale, { firstName }));
}

export async function sendPaymentConfirmationEmail(
  to: string,
  locale: Locale,
  args: { packName: string; amountXof: number },
) {
  return dispatch(to, templates.paymentConfirmationTemplate(locale, args));
}

export async function sendBookingConfirmationEmail(
  to: string,
  locale: Locale,
  args: { packName: string; slotLabel: string },
) {
  return dispatch(to, templates.bookingConfirmationTemplate(locale, args));
}

export async function sendSessionReminderEmail(
  to: string,
  locale: Locale,
  args: { packName: string; slotLabel: string },
) {
  return dispatch(to, templates.sessionReminderTemplate(locale, args));
}

export async function sendReportAvailableEmail(to: string, locale: Locale, args: { packName: string }) {
  return dispatch(to, templates.reportAvailableTemplate(locale, args));
}

export async function sendPasswordResetEmail(to: string, locale: Locale, args: { resetUrl: string }) {
  return dispatch(to, templates.passwordResetTemplate(locale, args));
}

export async function sendSuperAdminPasswordChangedEmail(to: string, locale: Locale) {
  return dispatch(to, templates.superAdminPasswordChangedTemplate(locale, { email: to }));
}

export async function sendNewsletterConfirmationEmail(
  to: string,
  locale: Locale,
  args: { confirmUrl: string; unsubscribeUrl: string },
) {
  return dispatch(to, templates.newsletterConfirmationTemplate(locale, args));
}

export async function sendAdminAlertEmail(
  to: string,
  locale: Locale,
  args: { title: string; detail: string; replyTo?: string },
) {
  return dispatch(to, templates.adminAlertTemplate(locale, args), args.replyTo);
}

/**
 * Operational AFF notifications go to one owner-controlled inbox.
 * RESEND_FROM_EMAIL is the verified sender; AFF_ADMIN_NOTIFICATION_EMAIL
 * is the human recipient.
 */
export function getAdminNotificationEmail(): string | null {
  const value = process.env.AFF_ADMIN_NOTIFICATION_EMAIL?.trim();
  return value || null;
}

export async function sendAdminNotificationEmail(args: {
  title: string;
  detail: string;
  replyTo?: string;
}) {
  const to = getAdminNotificationEmail();

  if (!to) {
    return { ok: false, error: "AFF_ADMIN_NOTIFICATION_EMAIL not set" };
  }

  // Admin notifications must never pretend to have been delivered through
  // the demo gateway in production.
  if (!isEmailConfigured()) {
    return { ok: false, error: "Resend is not configured" };
  }

  return sendAdminAlertEmail(to, "fr", args);
}

/** Sprint AFF e-mails: French only, answers go to the public contact address. */
export async function sendSprintEmailCode(to: string, args: sprintTemplates.SprintEmailCodeArgs) {
  return dispatch(to, sprintTemplates.sprintEmailCodeTemplate(args), getPublicContactEmail());
}

export async function sendSprintQuote(to: string, args: sprintTemplates.SprintQuoteArgs) {
  return dispatch(to, sprintTemplates.sprintQuoteTemplate(args), getPublicContactEmail());
}

export async function sendSprintPlaceConfirmed(to: string, args: sprintTemplates.SprintPlaceConfirmedArgs) {
  return dispatch(to, sprintTemplates.sprintPlaceConfirmedTemplate(args), getPublicContactEmail());
}

export async function sendStartupRequestReceived(to: string, args: sprintTemplates.StartupRequestArgs) {
  return dispatch(to, sprintTemplates.startupRequestTemplate(args), getPublicContactEmail());
}

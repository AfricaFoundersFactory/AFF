import { getEmailGateway } from "./gateway";
import * as templates from "./templates";

type Locale = "fr" | "en";

async function dispatch(to: string, rendered: { subject: string; html: string; text: string }) {
  const gateway = await getEmailGateway();
  return gateway.send({ to, ...rendered });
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

export async function sendAdminAlertEmail(
  to: string,
  locale: Locale,
  args: { title: string; detail: string },
) {
  return dispatch(to, templates.adminAlertTemplate(locale, args));
}

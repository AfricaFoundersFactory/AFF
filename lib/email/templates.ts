type Locale = "fr" | "en";

interface Rendered {
  subject: string;
  html: string;
  text: string;
}


function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function layout(bodyHtml: string, bodyText: string): { html: string; text: string } {
  const html = `<!doctype html><html><body style="font-family:system-ui,-apple-system,sans-serif;background:#F7F6F2;padding:32px;color:#151515">
<div style="max-width:520px;margin:0 auto;background:#FFFFFF;border-radius:16px;padding:32px">
<p style="font-weight:700;letter-spacing:0.04em;color:#6C2CF6;margin:0 0 24px">AFRICA FOUNDERS FACTORY</p>
${bodyHtml}
<p style="margin-top:32px;font-size:12px;color:#6b7280">Africa Founders Factory — une activité portée par CI Drone &amp; Robotics.</p>
</div></body></html>`;
  const text = `AFRICA FOUNDERS FACTORY\n\n${bodyText}\n\n—\nAfrica Founders Factory — une activité portée par CI Drone & Robotics.`;
  return { html, text };
}

export function signupConfirmationTemplate(locale: Locale, args: { firstName: string }): Rendered {
  const subject = locale === "fr" ? "Bienvenue sur AFF" : "Welcome to AFF";
  const body =
    locale === "fr"
      ? { html: `<p>Bonjour ${args.firstName},</p><p>Votre compte AFF est créé. Vous pouvez commencer votre AFF Score dès maintenant.</p>`, text: `Bonjour ${args.firstName},\n\nVotre compte AFF est créé. Vous pouvez commencer votre AFF Score dès maintenant.` }
      : { html: `<p>Hi ${args.firstName},</p><p>Your AFF account is ready. You can start your AFF Score now.</p>`, text: `Hi ${args.firstName},\n\nYour AFF account is ready. You can start your AFF Score now.` };
  return { subject, ...layout(body.html, body.text) };
}

export function paymentConfirmationTemplate(
  locale: Locale,
  args: { packName: string; amountXof: number },
): Rendered {
  const amount = `${args.amountXof.toLocaleString(locale === "fr" ? "fr-FR" : "en-US")} FCFA`;
  const subject = locale === "fr" ? `Paiement confirmé — ${args.packName}` : `Payment confirmed — ${args.packName}`;
  const body =
    locale === "fr"
      ? { html: `<p>Votre paiement de ${amount} pour <strong>${args.packName}</strong> est confirmé.</p>`, text: `Votre paiement de ${amount} pour ${args.packName} est confirmé.` }
      : { html: `<p>Your payment of ${amount} for <strong>${args.packName}</strong> is confirmed.</p>`, text: `Your payment of ${amount} for ${args.packName} is confirmed.` };
  return { subject, ...layout(body.html, body.text) };
}

export function bookingConfirmationTemplate(
  locale: Locale,
  args: { packName: string; slotLabel: string },
): Rendered {
  const subject = locale === "fr" ? "Votre séance AFF Mentor est confirmée" : "Your AFF Mentor session is confirmed";
  const body =
    locale === "fr"
      ? { html: `<p>Votre séance <strong>${args.packName}</strong> est confirmée pour le ${args.slotLabel}.</p><p>Nous préparons automatiquement votre dossier à partir de votre profil projet et de votre AFF Score.</p>`, text: `Votre séance ${args.packName} est confirmée pour le ${args.slotLabel}.\n\nNous préparons automatiquement votre dossier à partir de votre profil projet et de votre AFF Score.` }
      : { html: `<p>Your <strong>${args.packName}</strong> session is confirmed for ${args.slotLabel}.</p><p>We're automatically preparing your file from your project profile and AFF Score.</p>`, text: `Your ${args.packName} session is confirmed for ${args.slotLabel}.\n\nWe're automatically preparing your file from your project profile and AFF Score.` };
  return { subject, ...layout(body.html, body.text) };
}

export function sessionReminderTemplate(
  locale: Locale,
  args: { packName: string; slotLabel: string },
): Rendered {
  const subject = locale === "fr" ? "Rappel — votre séance AFF Mentor approche" : "Reminder — your AFF Mentor session is coming up";
  const body =
    locale === "fr"
      ? { html: `<p>Votre séance <strong>${args.packName}</strong> a lieu le ${args.slotLabel}.</p>`, text: `Votre séance ${args.packName} a lieu le ${args.slotLabel}.` }
      : { html: `<p>Your <strong>${args.packName}</strong> session is on ${args.slotLabel}.</p>`, text: `Your ${args.packName} session is on ${args.slotLabel}.` };
  return { subject, ...layout(body.html, body.text) };
}

export function reportAvailableTemplate(locale: Locale, args: { packName: string }): Rendered {
  const subject = locale === "fr" ? "Votre compte-rendu est disponible" : "Your session report is available";
  const body =
    locale === "fr"
      ? { html: `<p>Le compte-rendu de votre séance <strong>${args.packName}</strong> est disponible dans votre tableau de bord, et votre feuille de route a été mise à jour.</p>`, text: `Le compte-rendu de votre séance ${args.packName} est disponible dans votre tableau de bord, et votre feuille de route a été mise à jour.` }
      : { html: `<p>Your <strong>${args.packName}</strong> session report is available in your dashboard, and your roadmap has been updated.</p>`, text: `Your ${args.packName} session report is available in your dashboard, and your roadmap has been updated.` };
  return { subject, ...layout(body.html, body.text) };
}

export function passwordResetTemplate(locale: Locale, args: { resetUrl: string }): Rendered {
  const subject = locale === "fr" ? "Réinitialisation de votre mot de passe AFF" : "Reset your AFF password";
  const body =
    locale === "fr"
      ? { html: `<p>Cliquez sur le lien ci-dessous pour réinitialiser votre mot de passe. Ce lien expire rapidement.</p><p><a href="${args.resetUrl}">${args.resetUrl}</a></p><p>Si vous n'êtes pas à l'origine de cette demande, ignorez cet email.</p>`, text: `Réinitialisez votre mot de passe : ${args.resetUrl}\n\nSi vous n'êtes pas à l'origine de cette demande, ignorez cet email.` }
      : { html: `<p>Click the link below to reset your password. This link expires soon.</p><p><a href="${args.resetUrl}">${args.resetUrl}</a></p><p>If you didn't request this, ignore this email.</p>`, text: `Reset your password: ${args.resetUrl}\n\nIf you didn't request this, ignore this email.` };
  return { subject, ...layout(body.html, body.text) };
}

export function superAdminPasswordChangedTemplate(locale: Locale, args: { email: string }): Rendered {
  const subject = locale === "fr" ? "Mot de passe Super Admin modifié" : "Super Admin password changed";
  const body =
    locale === "fr"
      ? { html: `<p>Le mot de passe du compte Super Admin <strong>${args.email}</strong> vient d'être modifié.</p><p>Si vous n'êtes pas à l'origine de ce changement, contactez immédiatement le propriétaire de la plateforme.</p>`, text: `Le mot de passe du compte Super Admin ${args.email} vient d'être modifié.\n\nSi vous n'êtes pas à l'origine de ce changement, contactez immédiatement le propriétaire de la plateforme.` }
      : { html: `<p>The Super Admin account <strong>${args.email}</strong>'s password was just changed.</p><p>If you didn't make this change, contact the platform owner immediately.</p>`, text: `The Super Admin account ${args.email}'s password was just changed.\n\nIf you didn't make this change, contact the platform owner immediately.` };
  return { subject, ...layout(body.html, body.text) };
}

export function adminAlertTemplate(locale: Locale, args: { title: string; detail: string }): Rendered {
  const subject = `[AFF Admin] ${args.title}`;
  const safeTitle = escapeHtml(args.title);
  const safeDetail = escapeHtml(args.detail).replaceAll("\n", "<br>");
  const body = {
    html: `<p><strong>${safeTitle}</strong></p><p>${safeDetail}</p>`,
    text: `${args.title}\n\n${args.detail}`,
  };
  return { subject, ...layout(body.html, body.text) };
}

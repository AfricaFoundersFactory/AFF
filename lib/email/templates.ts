type Locale = "fr" | "en";

interface Rendered {
  subject: string;
  html: string;
  text: string;
}

export function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function layout(bodyHtml: string, bodyText: string, locale: Locale = "fr"): { html: string; text: string } {
  const footerLineHtml =
    locale === "fr"
      ? "Africa Founders Factory, plateforme portée par CI Drone &amp; Robotics."
      : "Africa Founders Factory, a platform operated by CI Drone &amp; Robotics.";
  const footerLineText =
    locale === "fr"
      ? "Africa Founders Factory, plateforme portée par CI Drone & Robotics."
      : "Africa Founders Factory, a platform operated by CI Drone & Robotics.";

  const html = `<!doctype html><html><body style="font-family:system-ui,-apple-system,sans-serif;background:#F7F6F2;padding:32px;color:#151515">
<div style="max-width:520px;margin:0 auto;background:#FFFFFF;border-radius:16px;padding:32px">
<p style="font-weight:700;letter-spacing:0.04em;color:#6C2CF6;margin:0 0 24px">AFRICA FOUNDERS FACTORY</p>
${bodyHtml}
<p style="margin-top:32px;font-size:12px;color:#6b7280">${footerLineHtml}</p>
</div></body></html>`;
  const text = `AFRICA FOUNDERS FACTORY\n\n${bodyText}\n\n---\n${footerLineText}`;
  return { html, text };
}

export function signupConfirmationTemplate(locale: Locale, args: { firstName: string }): Rendered {
  const subject = locale === "fr" ? "Bienvenue sur AFF" : "Welcome to AFF";
  const safeName = escapeHtml(args.firstName);
  const body =
    locale === "fr"
      ? {
          html: `<p>Bonjour ${safeName},</p><p>Votre compte AFF est créé. Vous pouvez commencer votre AFF Score dès maintenant.</p>`,
          text: `Bonjour ${args.firstName},\n\nVotre compte AFF est créé. Vous pouvez commencer votre AFF Score dès maintenant.`,
        }
      : {
          html: `<p>Hi ${safeName},</p><p>Your AFF account is ready. You can start your AFF Score now.</p>`,
          text: `Hi ${args.firstName},\n\nYour AFF account is ready. You can start your AFF Score now.`,
        };
  return { subject, ...layout(body.html, body.text, locale) };
}

export function paymentConfirmationTemplate(
  locale: Locale,
  args: { packName: string; amountXof: number },
): Rendered {
  const amount = `${args.amountXof.toLocaleString(locale === "fr" ? "fr-FR" : "en-US")} FCFA`;
  const subject = locale === "fr" ? `Paiement confirmé : ${args.packName}` : `Payment confirmed: ${args.packName}`;
  const safePack = escapeHtml(args.packName);
  const body =
    locale === "fr"
      ? {
          html: `<p>Votre paiement de ${amount} pour <strong>${safePack}</strong> est confirmé.</p>`,
          text: `Votre paiement de ${amount} pour ${args.packName} est confirmé.`,
        }
      : {
          html: `<p>Your payment of ${amount} for <strong>${safePack}</strong> is confirmed.</p>`,
          text: `Your payment of ${amount} for ${args.packName} is confirmed.`,
        };
  return { subject, ...layout(body.html, body.text, locale) };
}

export function bookingConfirmationTemplate(
  locale: Locale,
  args: { packName: string; slotLabel: string },
): Rendered {
  const subject = locale === "fr" ? "Votre séance AFF Mentor est confirmée" : "Your AFF Mentor session is confirmed";
  const safePack = escapeHtml(args.packName);
  const safeSlot = escapeHtml(args.slotLabel);
  const body =
    locale === "fr"
      ? {
          html: `<p>Votre séance <strong>${safePack}</strong> est confirmée pour le ${safeSlot}.</p><p>Nous préparons automatiquement votre dossier à partir de votre profil projet et de votre AFF Score.</p>`,
          text: `Votre séance ${args.packName} est confirmée pour le ${args.slotLabel}.\n\nNous préparons automatiquement votre dossier à partir de votre profil projet et de votre AFF Score.`,
        }
      : {
          html: `<p>Your <strong>${safePack}</strong> session is confirmed for ${safeSlot}.</p><p>We are preparing your file from your project profile and AFF Score.</p>`,
          text: `Your ${args.packName} session is confirmed for ${args.slotLabel}.\n\nWe are preparing your file from your project profile and AFF Score.`,
        };
  return { subject, ...layout(body.html, body.text, locale) };
}

export function sessionReminderTemplate(
  locale: Locale,
  args: { packName: string; slotLabel: string },
): Rendered {
  const subject = locale === "fr" ? "Rappel : votre séance AFF Mentor approche" : "Reminder: your AFF Mentor session is coming up";
  const safePack = escapeHtml(args.packName);
  const safeSlot = escapeHtml(args.slotLabel);
  const body =
    locale === "fr"
      ? {
          html: `<p>Votre séance <strong>${safePack}</strong> a lieu le ${safeSlot}.</p>`,
          text: `Votre séance ${args.packName} a lieu le ${args.slotLabel}.`,
        }
      : {
          html: `<p>Your <strong>${safePack}</strong> session is on ${safeSlot}.</p>`,
          text: `Your ${args.packName} session is on ${args.slotLabel}.`,
        };
  return { subject, ...layout(body.html, body.text, locale) };
}

export function reportAvailableTemplate(locale: Locale, args: { packName: string }): Rendered {
  const subject = locale === "fr" ? "Votre compte-rendu est disponible" : "Your session report is available";
  const safePack = escapeHtml(args.packName);
  const body =
    locale === "fr"
      ? {
          html: `<p>Le compte-rendu de votre séance <strong>${safePack}</strong> est disponible dans votre tableau de bord, et votre feuille de route a été mise à jour.</p>`,
          text: `Le compte-rendu de votre séance ${args.packName} est disponible dans votre tableau de bord, et votre feuille de route a été mise à jour.`,
        }
      : {
          html: `<p>Your <strong>${safePack}</strong> session report is available in your dashboard, and your roadmap has been updated.</p>`,
          text: `Your ${args.packName} session report is available in your dashboard, and your roadmap has been updated.`,
        };
  return { subject, ...layout(body.html, body.text, locale) };
}

export function passwordResetTemplate(locale: Locale, args: { resetUrl: string }): Rendered {
  const subject = locale === "fr" ? "Réinitialisation de votre mot de passe AFF" : "Reset your AFF password";
  const safeUrl = escapeHtml(args.resetUrl);
  const body =
    locale === "fr"
      ? {
          html: `<p>Cliquez sur le lien ci-dessous pour réinitialiser votre mot de passe. Ce lien expire rapidement.</p><p><a href="${safeUrl}">${safeUrl}</a></p><p>Si vous n'êtes pas à l'origine de cette demande, ignorez cet email.</p>`,
          text: `Réinitialisez votre mot de passe : ${args.resetUrl}\n\nSi vous n'êtes pas à l'origine de cette demande, ignorez cet email.`,
        }
      : {
          html: `<p>Click the link below to reset your password. This link expires soon.</p><p><a href="${safeUrl}">${safeUrl}</a></p><p>If you did not request this, ignore this email.</p>`,
          text: `Reset your password: ${args.resetUrl}\n\nIf you did not request this, ignore this email.`,
        };
  return { subject, ...layout(body.html, body.text, locale) };
}

export function superAdminPasswordChangedTemplate(locale: Locale, args: { email: string }): Rendered {
  const subject = locale === "fr" ? "Mot de passe Super Admin modifié" : "Super Admin password changed";
  const safeEmail = escapeHtml(args.email);
  const body =
    locale === "fr"
      ? {
          html: `<p>Le mot de passe du compte Super Admin <strong>${safeEmail}</strong> vient d'être modifié.</p><p>Si vous n'êtes pas à l'origine de ce changement, contactez immédiatement le propriétaire de la plateforme.</p>`,
          text: `Le mot de passe du compte Super Admin ${args.email} vient d'être modifié.\n\nSi vous n'êtes pas à l'origine de ce changement, contactez immédiatement le propriétaire de la plateforme.`,
        }
      : {
          html: `<p>The Super Admin account <strong>${safeEmail}</strong>'s password was just changed.</p><p>If you did not make this change, contact the platform owner immediately.</p>`,
          text: `The Super Admin account ${args.email}'s password was just changed.\n\nIf you did not make this change, contact the platform owner immediately.`,
        };
  return { subject, ...layout(body.html, body.text, locale) };
}

export function newsletterConfirmationTemplate(
  locale: Locale,
  args: { confirmUrl: string; unsubscribeUrl: string },
): Rendered {
  const subject =
    locale === "fr"
      ? "Confirmez votre inscription à la Newsletter AFF"
      : "Confirm your subscription to the AFF Newsletter";
  const safeConfirm = escapeHtml(args.confirmUrl);
  const safeUnsub = escapeHtml(args.unsubscribeUrl);

  const body =
    locale === "fr"
      ? {
          html: `<p>Bonjour,</p><p>Merci de votre intérêt pour la Newsletter Africa Founders Factory. Cliquez sur le lien ci-dessous pour confirmer votre inscription :</p><p><a href="${safeConfirm}" style="display:inline-block;padding:10px 18px;background:#6C2CF6;color:#ffffff;text-decoration:none;border-radius:8px;font-weight:600">Confirmer mon inscription</a></p><p style="font-size:13px;color:#5f5b6d">Si vous n'êtes pas à l'origine de cette demande ou souhaitez vous désinscrire à tout moment : <a href="${safeUnsub}">Se désinscrire</a>.</p>`,
          text: `Bonjour,\n\nMerci de votre intérêt pour la Newsletter Africa Founders Factory.\nConfirmez votre inscription via ce lien : ${args.confirmUrl}\n\nPour vous désinscrire à tout moment : ${args.unsubscribeUrl}`,
        }
      : {
          html: `<p>Hello,</p><p>Thank you for your interest in the Africa Founders Factory Newsletter. Please click below to confirm your subscription:</p><p><a href="${safeConfirm}" style="display:inline-block;padding:10px 18px;background:#6C2CF6;color:#ffffff;text-decoration:none;border-radius:8px;font-weight:600">Confirm my subscription</a></p><p style="font-size:13px;color:#5f5b6d">If you did not request this or wish to unsubscribe at any time: <a href="${safeUnsub}">Unsubscribe</a>.</p>`,
          text: `Hello,\n\nThank you for your interest in the Africa Founders Factory Newsletter.\nConfirm your subscription here: ${args.confirmUrl}\n\nTo unsubscribe at any time: ${args.unsubscribeUrl}`,
        };

  return { subject, ...layout(body.html, body.text, locale) };
}

export function adminAlertTemplate(locale: Locale, args: { title: string; detail: string }): Rendered {
  const subject = `[AFF Admin] ${args.title}`;
  const safeTitle = escapeHtml(args.title);
  const safeDetail = escapeHtml(args.detail).replaceAll("\n", "<br>");
  const body = {
    html: `<p><strong>${safeTitle}</strong></p><p>${safeDetail}</p>`,
    text: `${args.title}\n\n${args.detail}`,
  };
  return { subject, ...layout(body.html, body.text, locale) };
}

import { getPublicContactEmail } from "@/lib/mentor/whatsapp";
import { COMPANY_ISSUER, COMPANY_SIGNATURE } from "@/lib/site/company";
import { EMAIL_CODE, SPRINT_COHORT, formatXof } from "@/lib/sprint/config";
import { escapeHtml } from "./templates";

/**
 * Sprint AFF e-mails, in the colours of the Sprint page. Tables and inline
 * styles only: Gmail and Outlook drop everything else.
 */
type Rendered = { subject: string; html: string; text: string };

const RED = "#8C1747";
const TITLE = "#5B0F34";
const INK = "#3F1529";
const MUTED = "#624555";
const YELLOW = "#FBC95B";
const PAGE = "#D3EFDD";
const LINE = "#E3CBD4";
const FONT = "Lexend,-apple-system,'Segoe UI',Roboto,Arial,sans-serif";

function layout(preheader: string, bodyHtml: string, bodyText: string): { html: string; text: string } {
  const contact = getPublicContactEmail();
  const signature = COMPANY_SIGNATURE;
  const html = `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light only"></head>
<body style="margin:0;padding:0;background:${PAGE};color:${INK};font-family:${FONT}">
<div style="display:none;max-height:0;overflow:hidden">${escapeHtml(preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${PAGE}"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:14px;overflow:hidden">
<tr><td style="padding:20px 26px;border-bottom:1px solid ${LINE};font-size:16px;font-weight:600;color:${TITLE}">Africa Founders Factory</td></tr>
<tr><td style="padding:26px;font-size:16px;line-height:1.65;color:${INK}">${bodyHtml}</td></tr>
<tr><td style="padding:16px 26px 22px;border-top:1px solid ${LINE};font-size:14px;line-height:1.55;color:${MUTED}">${escapeHtml(signature)}<br>Une question ? Réponds à cet e-mail ou écris à ${escapeHtml(contact)}.</td></tr>
</table></td></tr></table></body></html>`;
  return { html, text: `${bodyText}\n\n---\n${signature}\nUne question ? Écris à ${contact}.` };
}

const heading = (text: string) => `<h1 style="margin:0 0 14px;font-size:23px;font-weight:600;line-height:1.3;color:${TITLE}">${text}</h1>`;
const paragraph = (html: string) => `<p style="margin:0 0 16px">${html}</p>`;
const ticket = (code: string) =>
  `<p style="margin:0 0 18px;background:${YELLOW};border-radius:10px;padding:16px;text-align:center;font-size:26px;font-weight:600;letter-spacing:1.5px;color:${INK}">${code}</p>`;

function rowsHtml(rows: [string, string][]): string {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 18px;border-collapse:collapse">${rows
    .map(
      ([label, value]) =>
        `<tr><td style="padding:9px 12px 9px 0;border-top:1px solid ${LINE};vertical-align:top;width:38%;font-size:14px;color:${MUTED}">${escapeHtml(label)}</td><td style="padding:9px 0;border-top:1px solid ${LINE};vertical-align:top;font-weight:600">${escapeHtml(value)}</td></tr>`,
    )
    .join("")}</table>`;
}

export type SprintEmailCodeArgs = { firstName: string; code: string };

export function sprintEmailCodeTemplate({ firstName, code }: SprintEmailCodeArgs): Rendered {
  const spaced = `${code.slice(0, 3)} ${code.slice(3)}`;
  const minutes = EMAIL_CODE.ttlMinutes;
  return {
    subject: `${spaced} : ton code pour le Sprint AFF`,
    ...layout(
      `Valable ${minutes} minutes.`,
      heading("Ton code de validation") +
        paragraph(`Bonjour ${escapeHtml(firstName)}, entre ce code sur la page d'inscription pour valider ton adresse e-mail.`) +
        ticket(spaced) +
        paragraph(`Il est valable ${minutes} minutes. Si tu n'as rien demandé, ignore cet e-mail.`),
      `Bonjour ${firstName},\n\nEntre ce code sur la page d'inscription pour valider ton adresse e-mail : ${spaced}\n\nIl est valable ${minutes} minutes. Si tu n'as rien demandé, ignore cet e-mail.`,
    ),
  };
}

export type SprintQuoteArgs = {
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  voucherCode: string;
  amountXof: number;
  methodLabel: string;
  issuedAt: Date;
  deadline: string;
  whatsappUrl: string | null;
};

export function sprintQuoteTemplate(args: SprintQuoteArgs): Rendered {
  const amount = formatXof(args.amountXof);
  const date = new Intl.DateTimeFormat("fr-FR", { timeZone: "UTC", dateStyle: "long" }).format(args.issuedAt);
  const rows: [string, string][] = [
    ["Devis", args.voucherCode],
    ["Date", date],
    ["Client", `${args.firstName} ${args.lastName}, ${args.phone}`],
    [
      "Prestation",
      `Sprint AFF, ${SPRINT_COHORT.name}. Coaching en groupe de ${SPRINT_COHORT.places} au maximum, quatre semaines, ${SPRINT_COHORT.sessions} séances en direct sur Google Meet, ${SPRINT_COHORT.dates}.`,
    ],
    ["Total, en une fois", amount],
    ["Moyen de paiement", args.methodLabel],
    ["Valable jusqu'au", args.deadline],
    ["Émis par", COMPANY_ISSUER],
  ];
  const steps = [
    `Envoie ton code ${args.voucherCode} sur WhatsApp.`,
    `Tu reçois le numéro de dépôt ${args.methodLabel}. Vérifie-le avant d'envoyer ton argent.`,
    `Dépose ${amount}, puis envoie la capture dans la même discussion.`,
    "Dès que le paiement est reçu, tu as la confirmation de ta place par e-mail.",
  ];
  const button = args.whatsappUrl
    ? `<p style="margin:0 0 18px"><a href="${escapeHtml(args.whatsappUrl)}" style="display:inline-block;background:${RED};color:#ffffff;text-decoration:none;font-weight:600;padding:14px 22px;border-radius:12px">Envoyer mon code sur WhatsApp</a></p>`
    : paragraph(`Écris-nous à ${escapeHtml(getPublicContactEmail())} avec ton code : nous te répondons avec le numéro de dépôt.`);
  const minimum = `Le groupe démarre à partir de ${SPRINT_COHORT.minimum} inscrits. En dessous, la date est décalée et tu peux récupérer ton argent.`;

  return {
    subject: `Ton devis Sprint AFF, ${amount.replaceAll("\u00a0", " ")} : ${args.voucherCode}`,
    ...layout(
      `Ton code ${args.voucherCode} est valable jusqu'au ${args.deadline}.`,
      heading("Ton devis pour le Sprint AFF") +
        paragraph(`Bonjour ${escapeHtml(args.firstName)}, voici ton devis et ton code de paiement.`) +
        ticket(escapeHtml(args.voucherCode)) +
        rowsHtml(rows) +
        `<h2 style="margin:0 0 8px;font-size:18px;font-weight:600;color:${TITLE}">Pour payer</h2>` +
        `<ol style="margin:0 0 18px;padding-left:20px">${steps.map((s) => `<li style="margin:0 0 6px">${escapeHtml(s)}</li>`).join("")}</ol>` +
        button +
        paragraph(escapeHtml(minimum)),
      [
        `Bonjour ${args.firstName},`,
        "Voici ton devis et ton code de paiement.",
        rows.map(([label, value]) => `${label} : ${value}`).join("\n"),
        `Pour payer :\n${steps.map((s, i) => `${i + 1}. ${s}`).join("\n")}`,
        args.whatsappUrl ? `Envoyer mon code sur WhatsApp : ${args.whatsappUrl}` : "",
        minimum,
      ]
        .filter(Boolean)
        .join("\n\n"),
    ),
  };
}

export type SprintPlaceConfirmedArgs = {
  firstName: string;
  voucherCode: string;
  amountXof: number;
  methodLabel: string;
};

export function sprintPlaceConfirmedTemplate(args: SprintPlaceConfirmedArgs): Rendered {
  const amount = formatXof(args.amountXof);
  const next = [
    `Première séance : ${SPRINT_COHORT.firstSession}, sur Google Meet.`,
    "Avant cette date, tu reçois par e-mail le lien Google Meet et l'engagement de confidentialité à signer.",
    "Ton projet reste confidentiel : il n'est jamais montré hors de ton groupe sans ton accord écrit.",
  ];
  return {
    subject: `Ta place est confirmée : Sprint AFF, ${SPRINT_COHORT.name}`,
    ...layout(
      `Paiement de ${amount} reçu. Rendez-vous ${SPRINT_COHORT.firstSession}.`,
      heading(`Bienvenue dans la ${SPRINT_COHORT.name}, ${escapeHtml(args.firstName)}`) +
        paragraph(`Ton paiement de <strong>${escapeHtml(amount)}</strong> par ${escapeHtml(args.methodLabel)} est reçu (code ${escapeHtml(args.voucherCode)}). Ta place est confirmée.`) +
        `<ul style="margin:0 0 18px;padding-left:20px">${next.map((s) => `<li style="margin:0 0 6px">${escapeHtml(s)}</li>`).join("")}</ul>`,
      `Bienvenue dans la ${SPRINT_COHORT.name}, ${args.firstName}.\n\nTon paiement de ${amount} par ${args.methodLabel} est reçu (code ${args.voucherCode}). Ta place est confirmée.\n\n${next.map((s) => `- ${s}`).join("\n")}`,
    ),
  };
}

export type StartupRequestArgs = { name: string; offerName: string };

/** Acknowledgement of a request sent from /fr/startups. */
export function startupRequestTemplate({ name, offerName }: StartupRequestArgs): Rendered {
  const next = [
    "Marouane lit ta demande lui-même.",
    "Il te répond par e-mail, avec ses questions ou une proposition de date.",
    "Si le programme te convient, tu reçois un devis. Tu ne paies rien avant.",
  ];
  const secret = "Ce que tu nous as écrit reste confidentiel.";
  return {
    subject: "Ta demande est bien arrivée",
    ...layout(
      `${offerName} : la suite.`,
      heading("Ta demande est bien arrivée") +
        paragraph(`Bonjour ${escapeHtml(name)}, nous avons reçu ta demande pour le <strong>${escapeHtml(offerName)}</strong>.`) +
        `<ul style="margin:0 0 18px;padding-left:20px">${next.map((s) => `<li style="margin:0 0 6px">${escapeHtml(s)}</li>`).join("")}</ul>` +
        paragraph(secret),
      `Bonjour ${name},\n\nNous avons reçu ta demande pour le ${offerName}.\n\n${next.map((s) => `- ${s}`).join("\n")}\n\n${secret}`,
    ),
  };
}

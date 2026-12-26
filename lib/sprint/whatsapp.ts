import type { SprintPaymentMethod } from "@/db/schema";
import { getConfiguredWhatsAppNumber } from "@/lib/mentor/whatsapp";
import { SPRINT_COHORT, SPRINT_PAYMENT_METHODS, formatXof } from "./config";

export type SprintVoucherMessage = {
  voucherCode: string;
  firstName: string;
  lastName: string;
  amountXof: number;
  paymentMethod: SprintPaymentMethod;
};

/**
 * Message the visitor sends to the owner's WhatsApp Business number. It asks
 * for the deposit number, so it still makes sense when WhatsApp's automatic
 * greeting does not fire (contact already active in the last 14 days).
 */
export function buildSprintWhatsAppMessage(args: SprintVoucherMessage): string {
  return [
    `Bonjour, je m'inscris au Sprint AFF, ${SPRINT_COHORT.name}.`,
    `Code : ${args.voucherCode}`,
    `Nom : ${args.firstName} ${args.lastName}`,
    `Montant : ${formatXof(args.amountXof).replaceAll("\u00a0", " ")}`,
    `Paiement : ${SPRINT_PAYMENT_METHODS[args.paymentMethod]}`,
    "Quel est le numéro de dépôt ?",
  ].join("\n");
}

/** Null when AFF_WHATSAPP_NUMBER is missing: the page then shows the e-mail contact instead of a dead button. */
export function buildSprintWhatsAppUrl(args: SprintVoucherMessage): string | null {
  const digits = getConfiguredWhatsAppNumber();
  if (!digits) return null;
  return `https://wa.me/${digits}?text=${encodeURIComponent(buildSprintWhatsAppMessage(args))}`;
}

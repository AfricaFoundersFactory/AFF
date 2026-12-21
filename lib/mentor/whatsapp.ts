import { MENTOR_PACKS, MENTOR_PACK_NAMES, isPublicOfferCode, type PublicOfferCode } from "./catalog";

export type OfferBookingLocale = "fr" | "en";

export type CommercialBookingChannel =
  | {
      mode: "free_score";
      href: string;
      external: false;
    }
  | {
      mode: "whatsapp";
      href: string;
      external: true;
      message: string;
    }
  | {
      mode: "email_fallback";
      href: string;
      mailtoHref: string;
      external: false;
      subject: string;
      message: string;
    };

const DEFAULT_CONTACT_EMAIL = "contact@africafoundersfactory.com";

export function getPublicContactEmail(): string {
  const configured = process.env.AFF_CONTACT_EMAIL?.trim();
  return configured && configured.includes("@") ? configured : DEFAULT_CONTACT_EMAIL;
}

/**
 * Normalizes the configured business WhatsApp phone number (digits only,
 * international E.164 format without `+`, 8..15 digits). Never invents a
 * fallback phone number if the variable is unset or malformed.
 */
export function getConfiguredWhatsAppNumber(): string | null {
  const raw = (
    process.env.AFF_WHATSAPP_NUMBER ??
    process.env.NEXT_PUBLIC_AFF_WHATSAPP_NUMBER ??
    ""
  ).trim();
  if (!raw) return null;

  // Reject obvious non-phone placeholders (letters like "TODO", "XXX").
  if (/[a-zA-Z]/.test(raw)) return null;

  const digits = raw.replace(/[^\d]/g, "");
  if (digits.length < 8 || digits.length > 15) return null;
  if (/^0+$/.test(digits)) return null;

  return digits;
}

export function formatXofPrice(priceXof: number, locale: OfferBookingLocale): string {
  if (locale === "fr") {
    // Standard French space grouping: "30 000 FCFA"
    const grouped = String(Math.trunc(priceXof)).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
    return `${grouped} FCFA`;
  }
  return `${Math.trunc(priceXof).toLocaleString("en-US")} FCFA`;
}

export function buildOfferReservationMessage(
  code: PublicOfferCode,
  locale: OfferBookingLocale,
): { subject: string; message: string } {
  const pack = MENTOR_PACKS[code];
  const offerName = MENTOR_PACK_NAMES[code];

  if (pack.priceXof && pack.priceXof > 0) {
    const formattedPrice = formatXofPrice(pack.priceXof, locale);
    if (locale === "fr") {
      return {
        subject: `Demande de réservation : ${offerName} (${formattedPrice})`,
        message: `Bonjour, je souhaite réserver l'offre ${offerName} à ${formattedPrice}. Pouvez-vous m'indiquer les disponibilités et les modalités de paiement ?`,
      };
    }
    return {
      subject: `Booking request: ${offerName} (${formattedPrice})`,
      message: `Hello, I would like to book the ${offerName} offer at ${formattedPrice}. Could you share your availability and payment details?`,
    };
  }

  if (locale === "fr") {
    return {
      subject: `Demande d'accompagnement : ${offerName}`,
      message: `Bonjour, je souhaite obtenir des informations et réserver un échange pour l'offre ${offerName}. Pouvez-vous m'indiquer les disponibilités et les modalités d'accompagnement ?`,
    };
  }
  return {
    subject: `Support inquiry: ${offerName}`,
    message: `Hello, I would like to discuss and schedule an introductory call for the ${offerName} offer. Could you share your availability and engagement details?`,
  };
}

/**
 * Resolves the active CTA target for each of the 6 public offers:
 * - AFF_SCORE_FREE -> `/score`
 * - Commercial offers with `AFF_WHATSAPP_NUMBER` set -> `https://wa.me/<digits>?text=...`
 * - Commercial offers without `AFF_WHATSAPP_NUMBER` -> functional pre-filled
 *   contact form (`/about?offer=<code>#contact`) plus `mailto:` fallback, so
 *   no dead or inoperative WhatsApp button is ever rendered.
 */
export function resolveOfferBookingChannel(
  code: PublicOfferCode,
  locale: OfferBookingLocale,
): CommercialBookingChannel {
  if (code === "AFF_SCORE_FREE") {
    return {
      mode: "free_score",
      href: "/score",
      external: false,
    };
  }

  const { subject, message } = buildOfferReservationMessage(code, locale);
  const whatsappDigits = getConfiguredWhatsAppNumber();

  if (whatsappDigits) {
    return {
      mode: "whatsapp",
      href: `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(message)}`,
      external: true,
      message,
    };
  }

  const contactEmail = getPublicContactEmail();
  return {
    mode: "email_fallback",
    href: `/about?offer=${encodeURIComponent(code)}#contact`,
    mailtoHref: `mailto:${contactEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`,
    external: false,
    subject,
    message,
  };
}

export function getPrefillForOfferQuery(
  rawOffer: string | undefined,
  locale: OfferBookingLocale,
): { subject: string; message: string } | null {
  if (!rawOffer) return null;
  if (rawOffer === "EBOOK_INQUIRY") {
    if (locale === "fr") {
      return {
        subject: "Ebook : Bâtir une Startup Tech en Afrique",
        message:
          "Bonjour, je souhaite être informé des modalités d'acquisition de l'ebook « Bâtir une Startup Tech en Afrique » par Marouane Jebbar.",
      };
    }
    return {
      subject: "Ebook: Building a Tech Startup in Africa",
      message:
        "Hello, I would like to receive purchase details for the ebook \"Building a Tech Startup in Africa\" by Marouane Jebbar.",
    };
  }
  if (!isPublicOfferCode(rawOffer) || rawOffer === "AFF_SCORE_FREE") return null;
  return buildOfferReservationMessage(rawOffer, locale);
}

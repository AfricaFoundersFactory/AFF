import { afterEach, describe, expect, it } from "vitest";
import { PUBLIC_OFFER_CODES, MENTOR_PACKS } from "./catalog";
import {
  buildOfferReservationMessage,
  getConfiguredWhatsAppNumber,
  resolveOfferBookingChannel,
} from "./whatsapp";

describe("6-offer public catalog & WhatsApp commercial booking flow", () => {
  const originalWa = process.env.AFF_WHATSAPP_NUMBER;
  const originalPublicWa = process.env.NEXT_PUBLIC_AFF_WHATSAPP_NUMBER;

  afterEach(() => {
    if (originalWa === undefined) delete process.env.AFF_WHATSAPP_NUMBER;
    else process.env.AFF_WHATSAPP_NUMBER = originalWa;
    if (originalPublicWa === undefined) delete process.env.NEXT_PUBLIC_AFF_WHATSAPP_NUMBER;
    else process.env.NEXT_PUBLIC_AFF_WHATSAPP_NUMBER = originalPublicWa;
  });

  it("exposes exactly the 6 authorized public offers with updated prices", () => {
    expect(PUBLIC_OFFER_CODES).toEqual([
      "AFF_SCORE_FREE",
      "AFF_DIAGNOSTIC",
      "DECISION_ROOM",
      "BUSINESS_MODEL_SPRINT",
      "EXECUTIVE_ADVISORY",
      "AFF_EXPERT_PACK",
    ]);
    expect(MENTOR_PACKS.AFF_SCORE_FREE.priceXof).toBe(0);
    expect(MENTOR_PACKS.AFF_DIAGNOSTIC.priceXof).toBe(30_000);
    expect(MENTOR_PACKS.DECISION_ROOM.priceXof).toBe(45_000);
    expect(MENTOR_PACKS.BUSINESS_MODEL_SPRINT.priceXof).toBe(59_000);
    expect(MENTOR_PACKS.EXECUTIVE_ADVISORY.priceXof).toBeNull();
    expect(MENTOR_PACKS.AFF_EXPERT_PACK.priceXof).toBeNull();

    const publicFromRecord = Object.values(MENTOR_PACKS).filter((p) => p.publicOffer);
    expect(publicFromRecord).toHaveLength(6);
  });

  it("formats personalized WhatsApp messages with offer name and price when applicable", () => {
    const diag = buildOfferReservationMessage("AFF_DIAGNOSTIC", "fr");
    expect(diag.message).toBe(
      "Bonjour, je souhaite réserver l'offre AFF Diagnostic à 30 000 FCFA. Pouvez-vous m'indiquer les disponibilités et les modalités de paiement ?",
    );

    const sprintEn = buildOfferReservationMessage("BUSINESS_MODEL_SPRINT", "en");
    expect(sprintEn.message).toContain("AFF Business Model Sprint");
    expect(sprintEn.message).toContain("59,000 FCFA");

    const expertFr = buildOfferReservationMessage("AFF_EXPERT_PACK", "fr");
    expect(expertFr.message).toContain("AFF Expert Pack");
    expect(expertFr.message).not.toContain("null");
  });

  it("falls back cleanly to functional email/contact flow when AFF_WHATSAPP_NUMBER is absent", () => {
    delete process.env.AFF_WHATSAPP_NUMBER;
    delete process.env.NEXT_PUBLIC_AFF_WHATSAPP_NUMBER;

    expect(getConfiguredWhatsAppNumber()).toBeNull();

    const channel = resolveOfferBookingChannel("AFF_DIAGNOSTIC", "fr");
    expect(channel.mode).toBe("email_fallback");
    if (channel.mode === "email_fallback") {
      expect(channel.href).toBe("/about?offer=AFF_DIAGNOSTIC#contact");
      expect(channel.mailtoHref).toContain("mailto:contact@africafoundersfactory.com");
      expect(decodeURIComponent(channel.mailtoHref)).toContain("30 000 FCFA");
    }
  });

  it("generates a direct wa.me deep link when AFF_WHATSAPP_NUMBER is configured", () => {
    process.env.AFF_WHATSAPP_NUMBER = "+225 07 00 00 00 00";

    expect(getConfiguredWhatsAppNumber()).toBe("2250700000000");

    const channel = resolveOfferBookingChannel("DECISION_ROOM", "fr");
    expect(channel.mode).toBe("whatsapp");
    if (channel.mode === "whatsapp") {
      expect(channel.external).toBe(true);
      expect(channel.href.startsWith("https://wa.me/2250700000000?text=")).toBe(true);
      expect(decodeURIComponent(channel.href)).toContain("AFF Decision Room à 45 000 FCFA");
    }
  });

  it("rejects placeholder strings so a non-numeric env value never creates a broken wa.me link", () => {
    process.env.AFF_WHATSAPP_NUMBER = "TODO_REPLACE_ME";
    expect(getConfiguredWhatsAppNumber()).toBeNull();
  });
});

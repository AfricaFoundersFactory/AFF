import { beforeEach, describe, expect, it } from "vitest";
import { __resetBookingStoresForTests } from "@/lib/demo/bookings";
import { createDraftBooking, setBookingSlot, attachPaymentToBooking, getBooking } from "./bookings";
import { createPendingPayment, getPaymentById } from "./payments";
import { grantEntitlement, listEntitlements } from "./entitlements";
import { processPaymentWebhook } from "./payment-webhook";

// Mission §23/§24: "un paiement ne crée pas deux entitlements", "statut
// paiement séparé du statut réservation", webhooks idempotents. These are
// the exact failure modes a retried provider webhook could otherwise cause.
describe("payment webhook processing is idempotent end-to-end", () => {
  beforeEach(() => {
    __resetBookingStoresForTests();
  });

  async function setUpPendingBookingAndPayment() {
    const booking = await createDraftBooking("user-1", "AFF_DIAGNOSTIC");
    await setBookingSlot(booking.id, "2026-02-01T10:00:00.000Z");
    const payment = await createPendingPayment({
      userId: "user-1",
      entitlementCode: "AFF_DIAGNOSTIC",
      provider: "cinetpay",
      providerRef: "ref-abc",
      amount: 50_000,
      currency: "XOF",
    });
    await attachPaymentToBooking(booking.id, payment.id);
    return { bookingId: booking.id, paymentId: payment.id };
  }

  it("a succeeded notification grants the entitlement and confirms the booking exactly once", async () => {
    const { bookingId, paymentId } = await setUpPendingBookingAndPayment();

    const first = await processPaymentWebhook("cinetpay", "ref-abc", true, { raw: 1 });
    expect(first).toEqual({ ok: true, alreadyProcessed: false });

    const payment = await getPaymentById(paymentId);
    expect(payment?.status).toBe("succeeded");

    const booking = await getBooking(bookingId);
    expect(booking?.status).toBe("confirmed");
    // Booking status and payment status are tracked separately, never merged.
    expect(booking?.status).not.toBe(payment?.status);

    expect(await listEntitlements("user-1")).toEqual(["AFF_DIAGNOSTIC"]);
  });

  it("a retried webhook for an already-succeeded payment never grants a second entitlement", async () => {
    await setUpPendingBookingAndPayment();

    await processPaymentWebhook("cinetpay", "ref-abc", true, { raw: 1 });
    const retry = await processPaymentWebhook("cinetpay", "ref-abc", true, { raw: 1, retry: true });

    expect(retry).toEqual({ ok: true, alreadyProcessed: true });
    expect(await listEntitlements("user-1")).toEqual(["AFF_DIAGNOSTIC"]);
  });

  it("a failed notification never grants an entitlement or confirms the booking", async () => {
    const { bookingId } = await setUpPendingBookingAndPayment();

    await processPaymentWebhook("cinetpay", "ref-abc", false, { raw: 1 });

    expect(await listEntitlements("user-1")).toEqual([]);
    const booking = await getBooking(bookingId);
    expect(booking?.status).toBe("awaiting_payment");
  });

  it("an unknown providerRef is rejected instead of silently granting anything", async () => {
    const outcome = await processPaymentWebhook("cinetpay", "does-not-exist", true, {});
    expect(outcome).toEqual({ ok: false, reason: "unknown_payment" });
  });

  it("manually granting the same code the webhook would grant is still a no-op the second time", async () => {
    await setUpPendingBookingAndPayment();
    await processPaymentWebhook("cinetpay", "ref-abc", true, {});

    const manualRetry = await grantEntitlement("user-1", "AFF_DIAGNOSTIC", "manual:admin-1");
    expect(manualRetry).toEqual({ granted: false, alreadyHeld: true });
  });
});

describe("payment webhook sends a confirmation email on success", () => {
  it("emails the founder when the booking's user has a known demo email", async () => {
    const { demoUser } = await import("@/lib/demo");
    const { demoSentEmails, __resetDemoEmailsForTests } = await import("@/lib/demo/emails");
    __resetDemoEmailsForTests();

    const booking = await createDraftBooking(demoUser.id, "AFF_DIAGNOSTIC");
    await setBookingSlot(booking.id, "2026-03-01T10:00:00.000Z");
    const payment = await createPendingPayment({
      userId: demoUser.id,
      entitlementCode: "AFF_DIAGNOSTIC",
      provider: "cinetpay",
      providerRef: "ref-email-test",
      amount: 50_000,
      currency: "XOF",
    });
    await attachPaymentToBooking(booking.id, payment.id);

    await processPaymentWebhook("cinetpay", "ref-email-test", true, {});

    expect(demoSentEmails.some((e) => e.to === demoUser.email && e.subject.includes("confirmé"))).toBe(true);
    expect(demoSentEmails.some((e) => e.to === demoUser.email && e.subject.includes("confirmée"))).toBe(true);
  });
});

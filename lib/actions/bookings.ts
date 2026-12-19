"use server";

/**
 * Server Action boundary for the AFF Mentor booking workflow (mission
 * §24): Pack -> Objectif -> Créneau -> Paiement -> Confirmation ->
 * Préparation automatique -> Séance -> Compte-rendu -> Roadmap -> Suivi.
 *
 * Every action re-checks `getSession()` and that the booking belongs to
 * the signed-in user before touching it — this is the IDOR guard the
 * mission's security section asks for: nothing here trusts a bookingId
 * from the client as proof of ownership.
 */
import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { getSession } from "@/lib/auth/session";
import { isBookableCode, getMentorPack } from "@/lib/mentor/catalog";
import * as bookingsService from "@/lib/services/bookings";
import { createPendingPayment, getPaymentById } from "@/lib/services/payments";
import { getGateway, isGatewayConfigured, canAcceptRealPayments } from "@/lib/payments/gateway";
import { processPaymentWebhook } from "@/lib/services/payment-webhook";
import type { EntitlementCode } from "@/types/domain";
import { sendAdminNotificationEmail } from "@/lib/email/send";

export type BookingActionResult =
  | { ok: true; booking: bookingsService.BookingRecord }
  | { ok: false; error: string };

async function requireOwnedBooking(bookingId: string) {
  const session = await getSession();
  if (!session) return { session: null, booking: null };
  const booking = await bookingsService.getBooking(bookingId);
  if (!booking || booking.userId !== session.user.id) return { session, booking: null };
  return { session, booking };
}

export async function createBookingAction(code: EntitlementCode): Promise<BookingActionResult> {
  const session = await getSession();
  if (!session) return { ok: false, error: "unauthenticated" };
  if (!isBookableCode(code)) return { ok: false, error: "not_bookable" };

  const booking = await bookingsService.createDraftBooking(session.user.id, code);

  try {
    await sendAdminNotificationEmail({
      title: "Nouvelle demande AFF Mentor",
      detail: [
        `Utilisateur: ${session.user.email ?? session.user.id}`,
        `Pack: ${code}`,
        `Booking: ${booking.id}`,
      ].join("\n"),
    });
  } catch (error) {
    console.error("[booking] admin notification failed", error);
  }

  return { ok: true, booking };
}

export async function setBookingObjectiveAction(bookingId: string, objective: string): Promise<BookingActionResult> {
  const { booking } = await requireOwnedBooking(bookingId);
  if (!booking) return { ok: false, error: "not_found" };
  if (!objective.trim()) return { ok: false, error: "objective_required" };

  await bookingsService.setBookingObjective(bookingId, objective.trim());
  const updated = await bookingsService.getBooking(bookingId);
  return updated ? { ok: true, booking: updated } : { ok: false, error: "not_found" };
}

export type CheckoutResult = { ok: true; redirectUrl: string } | { ok: false; error: string };

export async function selectSlotAndCheckoutAction(
  bookingId: string,
  slotStartsAt: string,
  locale: string,
): Promise<CheckoutResult> {
  const { session, booking } = await requireOwnedBooking(bookingId);
  if (!session || !booking) return { ok: false, error: "not_found" };

  const pack = getMentorPack(booking.entitlementCode);
  if (!pack || pack.priceXof === null) return { ok: false, error: "not_bookable" };

  await bookingsService.setBookingSlot(bookingId, slotStartsAt);

  const currency = "XOF";
  const provider = currency === "XOF" ? "cinetpay" : "stripe";

  // Launch safety rail: never let the demo "always succeeds" gateway be
  // reachable as a real public checkout path in production.
  if (!canAcceptRealPayments(provider)) {
    return { ok: false, error: "payments_not_yet_available" };
  }

  const providerRef = randomUUID();

  const payment = await createPendingPayment({
    userId: session.user.id,
    entitlementCode: booking.entitlementCode,
    provider,
    providerRef,
    amount: pack.priceXof,
    currency,
  });
  await bookingsService.attachPaymentToBooking(bookingId, payment.id);

  const gateway = await getGateway(provider);
  const origin = process.env.BETTER_AUTH_URL ?? "http://localhost:3000";
  const checkout = await gateway.initiateCheckout({
    amount: pack.priceXof,
    currency,
    description: `AFF Mentor — ${booking.entitlementCode}`,
    bookingId,
    providerRef,
    returnUrl: `${origin}/${locale}/mentor/book/confirmation/${bookingId}`,
  });

  revalidatePath("/[locale]/mentor/book/[code]", "layout");
  return { ok: true, redirectUrl: checkout.redirectUrl };
}

/**
 * Only reachable from the demo-checkout page (lib/payments/demo-gateway.ts),
 * which exists purely to demonstrate the flow when no real CinetPay/Stripe
 * credentials are configured. Goes through the exact same idempotent
 * processPaymentWebhook core a real provider notification would.
 */
export async function simulateDemoPaymentResultAction(
  bookingId: string,
  providerRef: string,
  succeeded: boolean,
): Promise<{ ok: boolean }> {
  const { booking } = await requireOwnedBooking(bookingId);
  if (!booking || !booking.paymentId) return { ok: false };

  const payment = await getPaymentById(booking.paymentId);
  if (!payment || payment.providerRef !== providerRef) return { ok: false };

  // Safety rail: this simulated-result path must never be reachable once a
  // real provider is configured — otherwise a client could call it to fake
  // a "succeeded" payment without ever paying. getGateway() already falls
  // back to the demo gateway only when isGatewayConfigured() is false; this
  // is the same guard enforced again, explicitly, at the action boundary.
  if (isGatewayConfigured(payment.provider)) return { ok: false };

  const outcome = await processPaymentWebhook(payment.provider, providerRef, succeeded, {
    providerRef,
    succeeded,
    simulated: true,
  });

  revalidatePath("/[locale]/mentor/book/[code]", "layout");
  return { ok: outcome.ok };
}

export async function getBookingForCurrentUserAction(bookingId: string): Promise<bookingsService.BookingRecord | null> {
  const { booking } = await requireOwnedBooking(bookingId);
  return booking;
}

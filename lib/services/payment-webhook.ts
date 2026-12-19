import type { PaymentProvider } from "@/types/domain";
import { findPaymentByProviderRef, markPaymentStatus } from "@/lib/services/payments";
import { grantEntitlement } from "@/lib/services/entitlements";
import { confirmBooking, getBookingByPaymentId } from "@/lib/services/bookings";

export type WebhookOutcome =
  | { ok: true; alreadyProcessed: boolean }
  | { ok: false; reason: "unknown_payment" };

/**
 * The single place that turns a verified provider notification into state
 * changes. Shared by every provider's route handler (and the demo
 * callback) so idempotency and the payment->entitlement->booking sequence
 * is implemented exactly once (mission §23/§24):
 *
 *  1. Look the payment up by (provider, providerRef) — never trust an id
 *     the request claims, only our own stored mapping.
 *  2. Atomically flip it from "pending" to a terminal status. If that
 *     transition doesn't happen (already terminal), stop: a retried
 *     webhook for an already-settled payment does nothing further, so it
 *     can never grant a second entitlement or re-confirm twice.
 *  3. Only on a genuine succeeded transition: grant the entitlement
 *     (itself idempotent on (userId, code)) and confirm the booking tied
 *     to this payment, if any.
 */
export async function processPaymentWebhook(
  provider: PaymentProvider,
  providerRef: string,
  succeeded: boolean,
  rawPayload: unknown,
): Promise<WebhookOutcome> {
  const paymentRecord = await findPaymentByProviderRef(provider, providerRef);
  if (!paymentRecord) {
    return { ok: false, reason: "unknown_payment" };
  }

  const { transitioned } = await markPaymentStatus(paymentRecord.id, succeeded ? "succeeded" : "failed", rawPayload);
  if (!transitioned) {
    return { ok: true, alreadyProcessed: true };
  }

  if (succeeded) {
    await grantEntitlement(paymentRecord.userId, paymentRecord.entitlementCode, `payment:${paymentRecord.id}`);
    const relatedBooking = await getBookingByPaymentId(paymentRecord.id);
    if (relatedBooking) {
      await confirmBooking(relatedBooking.id);
    }
  }

  return { ok: true, alreadyProcessed: false };
}

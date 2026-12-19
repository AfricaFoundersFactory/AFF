import type { PaymentProvider } from "@/types/domain";
import { findPaymentByProviderRef, markPaymentStatus } from "@/lib/services/payments";
import { grantEntitlement } from "@/lib/services/entitlements";
import { confirmBooking, getBookingByPaymentId } from "@/lib/services/bookings";
import { getUserEmail } from "@/lib/services/users";
import { sendPaymentConfirmationEmail, sendBookingConfirmationEmail, sendAdminNotificationEmail } from "@/lib/email/send";
import { MENTOR_PACK_NAMES } from "@/lib/mentor/catalog";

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

    // Best-effort notification — never let an email failure affect the
    // payment/entitlement outcome already committed above.
    try {
      const email = await getUserEmail(paymentRecord.userId);
      const packName = MENTOR_PACK_NAMES[paymentRecord.entitlementCode];
      if (email && packName) {
        await sendPaymentConfirmationEmail(email, "fr", {
          packName,
          amountXof: paymentRecord.amount,
        });
        if (relatedBooking?.slotStartsAt) {
          await sendBookingConfirmationEmail(email, "fr", {
            packName,
            slotLabel: new Date(relatedBooking.slotStartsAt).toLocaleString("fr-FR"),
          });
        }
      }
    } catch (err) {
      console.error("[payment-webhook] confirmation email failed", err);
    }
  }

  // Operational owner notification. It is deliberately best-effort:
  // payment state has already been committed and must never be rolled back
  // because an email provider is unavailable.
  try {
    const userEmail = await getUserEmail(paymentRecord.userId);
    const packName =
      MENTOR_PACK_NAMES[paymentRecord.entitlementCode] ??
      paymentRecord.entitlementCode;

    await sendAdminNotificationEmail({
      title: succeeded ? "Paiement AFF confirmé" : "Paiement AFF échoué",
      detail: [
        `Client: ${userEmail ?? paymentRecord.userId}`,
        `Offre: ${packName}`,
        `Montant: ${paymentRecord.amount.toLocaleString("fr-FR")} ${paymentRecord.currency}`,
        `Provider: ${provider}`,
        `Référence: ${providerRef}`,
      ].join("\n"),
    });
  } catch (error) {
    console.error("[payment-webhook] admin notification failed", error);
  }

  return { ok: true, alreadyProcessed: false };
}

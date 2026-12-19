import type { PaymentProvider } from "@/types/domain";

/**
 * Payment gateway abstraction (mission §22: CinetPay is the primary
 * provider for Mobile Money + cards in Africa; Stripe is kept as a
 * secondary, international-only abstraction — never the other way
 * around, and the CinetPay launch is never blocked on Stripe being ready).
 *
 * No real credentials live in this file or anywhere in the repo. Each
 * provider reads its secret from an env var named in .env.example and
 * throws a clear, actionable error if it is missing — it never falls back
 * to a fake/placeholder secret that would look like it worked.
 */
export type CheckoutSession = {
  /** The provider's own transaction id — becomes payment.providerRef. */
  providerRef: string;
  /** URL to redirect the browser to in order to pay. */
  redirectUrl: string;
};

export type InitiateCheckoutArgs = {
  amount: number;
  currency: string;
  description: string;
  /** Our own booking id, passed through so the webhook can find it back. */
  bookingId: string;
  returnUrl: string;
  /**
   * The id our own payment row was created with. Gateways are asked to
   * echo this back (CinetPay: used directly as transaction_id; Stripe:
   * carried in metadata since Stripe assigns its own session id) so the
   * webhook can always look the payment up by (provider, providerRef)
   * without any reconciliation step after initiateCheckout returns.
   */
  providerRef: string;
};

export interface PaymentGateway {
  readonly provider: PaymentProvider;
  initiateCheckout(args: InitiateCheckoutArgs): Promise<CheckoutSession>;
  /** Verifies a webhook's authenticity (signature/HMAC) before it is trusted. */
  verifyWebhookSignature(rawBody: string, headers: Headers): boolean;
  /** Extracts the normalized outcome from an already-verified webhook payload. */
  parseWebhookPayload(payload: unknown): { providerRef: string; succeeded: boolean } | null;
}

export function isGatewayConfigured(provider: PaymentProvider): boolean {
  if (provider === "cinetpay") {
    return Boolean(process.env.CINETPAY_API_KEY && process.env.CINETPAY_SITE_ID && process.env.CINETPAY_SECRET);
  }
  return Boolean(process.env.STRIPE_SECRET_KEY && process.env.STRIPE_WEBHOOK_SECRET);
}

/**
 * Production safety rail (launch decision: ship V1 without real payment
 * credentials rather than wait for them): the demo gateway — which never
 * charges anyone and always "succeeds" on a button click — must never be
 * reachable as a real public checkout path once NODE_ENV=production.
 * Checked both here (getGateway throws instead of silently demo-izing)
 * and by callers that want to show "not yet available" UI before the
 * user ever reaches a checkout button.
 */
export function canAcceptRealPayments(provider: PaymentProvider): boolean {
  if (isGatewayConfigured(provider)) return true;
  if (process.env.NODE_ENV !== "production") return true; // demo gateway OK in dev/staging
  return process.env.AFF_ALLOW_DEMO_PAYMENTS_IN_PRODUCTION === "true";
}

/** Preferred provider for a given currency — Mobile Money/XOF always goes to CinetPay. */
export function preferredProviderForCurrency(currency: string): PaymentProvider {
  return currency === "XOF" ? "cinetpay" : "stripe";
}

// Dynamic imports keep every caller's import surface to this one file, and
// mean the demo gateway is the only one ever loaded in an environment with
// no provider credentials at all (this sandbox included).
export async function getGateway(provider: PaymentProvider): Promise<PaymentGateway> {
  if (!isGatewayConfigured(provider)) {
    if (!canAcceptRealPayments(provider)) {
      throw new Error(
        `Payment provider "${provider}" has no real credentials and the demo gateway is disabled in ` +
          "production (NODE_ENV=production). Set the provider's env vars, or explicitly set " +
          "AFF_ALLOW_DEMO_PAYMENTS_IN_PRODUCTION=true if this is intentional (never for a real public launch).",
      );
    }
    return (await import("./demo-gateway")).demoGateway;
  }
  if (provider === "cinetpay") {
    return (await import("./cinetpay")).cinetpayGateway;
  }
  return (await import("./stripe")).stripeGateway;
}

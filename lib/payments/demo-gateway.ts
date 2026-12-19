import type { CheckoutSession, InitiateCheckoutArgs, PaymentGateway } from "./gateway";

/**
 * Demo gateway — used only when no real provider credentials are
 * configured (dev, this sandbox, CI). It never talks to CinetPay or
 * Stripe and never fabricates a "payment succeeded" state by itself: it
 * redirects to an in-app page that lets a developer/reviewer simulate the
 * provider's own redirect-back-with-result step, which then goes through
 * the exact same webhook-shaped, idempotent code path real payments do
 * (lib/services/payments.ts -> grantEntitlement -> confirmBooking).
 *
 * This exists so the booking flow can be demonstrated and screenshotted
 * end-to-end without real credentials — never used once CINETPAY_* or
 * STRIPE_* env vars are set (see lib/payments/gateway.ts:isGatewayConfigured).
 */
export const demoGateway: PaymentGateway = {
  provider: "cinetpay",

  async initiateCheckout(args: InitiateCheckoutArgs): Promise<CheckoutSession> {
    return {
      providerRef: args.providerRef,
      redirectUrl: `/mentor/book/demo-checkout/${args.bookingId}?ref=${encodeURIComponent(args.providerRef)}`,
    };
  },

  verifyWebhookSignature(): boolean {
    return true;
  },

  parseWebhookPayload(payload: unknown): { providerRef: string; succeeded: boolean } | null {
    if (typeof payload !== "object" || payload === null) return null;
    const body = payload as { providerRef?: string; succeeded?: boolean };
    if (typeof body.providerRef !== "string") return null;
    return { providerRef: body.providerRef, succeeded: Boolean(body.succeeded) };
  },
};

import { createHmac, timingSafeEqual } from "node:crypto";
import type { CheckoutSession, InitiateCheckoutArgs, PaymentGateway } from "./gateway";

/**
 * Stripe integration — secondary/international abstraction only (mission
 * §22). Used for non-XOF currencies; CinetPay stays the default for
 * Mobile Money and must never be blocked on this file being finished.
 * Requires STRIPE_SECRET_KEY / STRIPE_WEBHOOK_SECRET (names only, see
 * .env.example) — never hardcoded.
 */
export const stripeGateway: PaymentGateway = {
  provider: "stripe",

  async initiateCheckout(args: InitiateCheckoutArgs): Promise<CheckoutSession> {
    const secretKey = process.env.STRIPE_SECRET_KEY;
    if (!secretKey) {
      throw new Error(
        "Stripe is not configured: set STRIPE_SECRET_KEY (see .env.example). " +
          "No payment can be initiated without real provider credentials.",
      );
    }

    const params = new URLSearchParams({
      mode: "payment",
      success_url: args.returnUrl,
      cancel_url: args.returnUrl,
      "line_items[0][price_data][currency]": args.currency.toLowerCase(),
      "line_items[0][price_data][product_data][name]": args.description,
      "line_items[0][price_data][unit_amount]": String(Math.round(args.amount * 100)),
      "line_items[0][quantity]": "1",
      "metadata[bookingId]": args.bookingId,
      "metadata[appRef]": args.providerRef,
    });

    const response = await fetch("https://api.stripe.com/v1/checkout/sessions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${secretKey}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: params,
    });

    if (!response.ok) {
      throw new Error(`Stripe checkout session creation failed: HTTP ${response.status}`);
    }

    const data = (await response.json()) as { url: string };
    return { providerRef: args.providerRef, redirectUrl: data.url };
  },

  verifyWebhookSignature(rawBody: string, headers: Headers): boolean {
    const secret = process.env.STRIPE_WEBHOOK_SECRET;
    const sigHeader = headers.get("stripe-signature");
    if (!secret || !sigHeader) return false;

    const parts = Object.fromEntries(sigHeader.split(",").map((p) => p.split("=") as [string, string]));
    const timestamp = parts.t;
    const signature = parts.v1;
    if (!timestamp || !signature) return false;

    const expected = createHmac("sha256", secret).update(`${timestamp}.${rawBody}`).digest("hex");
    const expectedBuf = Buffer.from(expected, "hex");
    const signatureBuf = Buffer.from(signature, "hex");
    if (expectedBuf.length !== signatureBuf.length) return false;
    return timingSafeEqual(expectedBuf, signatureBuf);
  },

  parseWebhookPayload(payload: unknown): { providerRef: string; succeeded: boolean } | null {
    if (typeof payload !== "object" || payload === null) return null;
    const body = payload as { type?: string; data?: { object?: { metadata?: { appRef?: string } } } };
    const providerRef = body.data?.object?.metadata?.appRef;
    if (typeof providerRef !== "string") return null;
    const succeeded = body.type === "checkout.session.completed";
    return { providerRef, succeeded };
  },
};

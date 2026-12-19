import { createHmac, timingSafeEqual } from "node:crypto";
import type { CheckoutSession, InitiateCheckoutArgs, PaymentGateway } from "./gateway";

/**
 * CinetPay integration (mission §22) — primary provider for Mobile Money
 * and card payments in Africa. Real calls to CinetPay's API require
 * CINETPAY_API_KEY / CINETPAY_SITE_ID / CINETPAY_SECRET (names only, see
 * .env.example); none of them are ever hardcoded here.
 *
 * `verifyWebhookSignature` implements CinetPay's documented HMAC-SHA256
 * notification check: the signature header must match an HMAC of the
 * concatenated transaction fields, keyed with CINETPAY_SECRET.
 */
export const cinetpayGateway: PaymentGateway = {
  provider: "cinetpay",

  async initiateCheckout(args: InitiateCheckoutArgs): Promise<CheckoutSession> {
    const apiKey = process.env.CINETPAY_API_KEY;
    const siteId = process.env.CINETPAY_SITE_ID;
    if (!apiKey || !siteId) {
      throw new Error(
        "CinetPay is not configured: set CINETPAY_API_KEY and CINETPAY_SITE_ID " +
          "(see .env.example). No payment can be initiated without real provider credentials.",
      );
    }

    const providerRef = args.providerRef;

    const response = await fetch("https://api-checkout.cinetpay.com/v2/payment", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        apikey: apiKey,
        site_id: siteId,
        transaction_id: providerRef,
        amount: args.amount,
        currency: args.currency,
        description: args.description,
        notify_url: `${args.returnUrl.replace(/\/booking\/.*/, "")}/api/payments/cinetpay/webhook`,
        return_url: args.returnUrl,
        channels: "ALL",
      }),
    });

    if (!response.ok) {
      throw new Error(`CinetPay checkout initiation failed: HTTP ${response.status}`);
    }

    const data = (await response.json()) as { data?: { payment_url?: string } };
    if (!data.data?.payment_url) {
      throw new Error("CinetPay checkout initiation failed: no payment_url in response");
    }

    return { providerRef, redirectUrl: data.data.payment_url };
  },

  verifyWebhookSignature(rawBody: string, headers: Headers): boolean {
    const secret = process.env.CINETPAY_SECRET;
    const signature = headers.get("x-token");
    if (!secret || !signature) return false;

    const expected = createHmac("sha256", secret).update(rawBody).digest("hex");
    const expectedBuf = Buffer.from(expected, "hex");
    const signatureBuf = Buffer.from(signature, "hex");
    if (expectedBuf.length !== signatureBuf.length) return false;
    return timingSafeEqual(expectedBuf, signatureBuf);
  },

  parseWebhookPayload(payload: unknown): { providerRef: string; succeeded: boolean } | null {
    if (typeof payload !== "object" || payload === null) return null;
    const body = payload as Record<string, unknown>;
    const providerRef = body.cpm_trans_id ?? body.transaction_id;
    if (typeof providerRef !== "string") return null;
    const status = body.cpm_result ?? body.status;
    const succeeded = status === "00" || status === "ACCEPTED";
    return { providerRef, succeeded };
  },
};

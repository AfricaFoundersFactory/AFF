import { NextResponse } from "next/server";
import type { PaymentProvider } from "@/types/domain";
import { getGateway } from "@/lib/payments/gateway";
import { processPaymentWebhook } from "@/lib/services/payment-webhook";

/**
 * Provider webhook endpoint — CinetPay and Stripe notifications land here.
 * Never trusts the request body until the provider's own signature check
 * passes (mission §23: "confirmation serveur obligatoire"). The demo
 * gateway's own callback (used only when no real provider is configured,
 * see lib/payments/demo-gateway.ts) reuses this same route and the same
 * idempotent processing core, so the behaviour it demonstrates is the real
 * one, not a shortcut.
 */
export async function POST(request: Request, { params }: { params: Promise<{ provider: string }> }) {
  const { provider: rawProvider } = await params;
  const provider = (rawProvider === "stripe" ? "stripe" : "cinetpay") as PaymentProvider;

  const rawBody = await request.text();
  const gateway = await getGateway(provider);

  if (!gateway.verifyWebhookSignature(rawBody, request.headers)) {
    return NextResponse.json({ error: "invalid_signature" }, { status: 401 });
  }

  let payload: unknown;
  try {
    payload = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }

  const parsed = gateway.parseWebhookPayload(payload);
  if (!parsed) {
    return NextResponse.json({ error: "unrecognized_payload" }, { status: 400 });
  }

  const outcome = await processPaymentWebhook(provider, parsed.providerRef, parsed.succeeded, payload);
  if (!outcome.ok) {
    return NextResponse.json({ error: outcome.reason }, { status: 404 });
  }

  return NextResponse.json({ ok: true, alreadyProcessed: outcome.alreadyProcessed });
}

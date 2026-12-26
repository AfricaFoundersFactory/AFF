import type { EmailGateway } from "./gateway";

/**
 * Real Resend transport over its HTTP API — no SDK dependency, same
 * fetch-based pattern used by lib/payments/cinetpay.ts and stripe.ts.
 * Only reachable when RESEND_API_KEY/RESEND_FROM_EMAIL are set (see
 * gateway.ts's isEmailConfigured) — no credential is ever hardcoded here.
 */
export const resendGateway: EmailGateway = {
  provider: "resend",
  async send(args) {
    const apiKey = process.env.RESEND_API_KEY;
    const from = process.env.RESEND_FROM_EMAIL;
    if (!apiKey || !from) {
      return { ok: false, error: "RESEND_API_KEY/RESEND_FROM_EMAIL not set" };
    }

    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from,
          to: args.to,
          subject: args.subject,
          html: args.html,
          text: args.text,
          ...(args.replyTo ? { reply_to: args.replyTo } : {}),
        }),
      });

      if (!res.ok) {
        const body = await res.text().catch(() => "");
        return { ok: false, error: `Resend ${res.status}: ${body}` };
      }

      const data = (await res.json()) as { id?: string };
      return { ok: true, id: data.id };
    } catch (err) {
      return { ok: false, error: err instanceof Error ? err.message : String(err) };
    }
  },
};

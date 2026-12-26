export interface SendEmailArgs {
  to: string;
  subject: string;
  html: string;
  text: string;
  /** Where a human answer should go when the sender is a no-reply address. */
  replyTo?: string;
}

export interface EmailGateway {
  provider: "resend" | "demo";
  send(args: SendEmailArgs): Promise<{ ok: boolean; id?: string; error?: string }>;
}

export function isEmailConfigured(): boolean {
  return Boolean(process.env.RESEND_API_KEY && process.env.RESEND_FROM_EMAIL);
}

export async function getEmailGateway(): Promise<EmailGateway> {
  if (!isEmailConfigured()) {
    const { demoEmailGateway } = await import("./demo-gateway");
    return demoEmailGateway;
  }
  const { resendGateway } = await import("./resend-gateway");
  return resendGateway;
}

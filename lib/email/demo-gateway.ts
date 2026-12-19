import type { EmailGateway } from "./gateway";
import { demoSentEmails } from "../demo/emails";

let counter = 0;

export const demoEmailGateway: EmailGateway = {
  provider: "demo",
  async send(args) {
    counter += 1;
    const id = `demo_email_${counter}`;
    demoSentEmails.push({ ...args, id, sentAt: new Date().toISOString() });
    // Never silently "succeeds" without a trace: log so a developer running
    // locally without RESEND_API_KEY can see what would have been sent.
    console.log(`[demo-email] to=${args.to} subject="${args.subject}" id=${id}`);
    return { ok: true, id };
  },
};

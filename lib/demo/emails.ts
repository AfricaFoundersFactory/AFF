import type { SendEmailArgs } from "../email/gateway";

export interface DemoSentEmail extends SendEmailArgs {
  id: string;
  sentAt: string;
}

export const demoSentEmails: DemoSentEmail[] = [];

export function __resetDemoEmailsForTests() {
  demoSentEmails.length = 0;
}

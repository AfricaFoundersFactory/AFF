import { beforeEach, describe, expect, it } from "vitest";
import {
  __getMemoryNewsletterRecordForTests,
  __resetMemoryNewsletterForTests,
  confirmNewsletterSubscription,
  subscribeToNewsletter,
  unsubscribeNewsletterByEmail,
  unsubscribeNewsletterByToken,
} from "./newsletter";
import { __resetDemoEmailsForTests, demoSentEmails } from "@/lib/demo/emails";

describe("AFF Newsletter lifecycle (subscribe, explicit consent, confirm, unsubscribe)", () => {
  beforeEach(() => {
    __resetMemoryNewsletterForTests();
    __resetDemoEmailsForTests();
  });

  it("rejects subscription without explicit consent or with an invalid email", async () => {
    const noConsent = await subscribeToNewsletter({
      email: "amina@kilipay.ci",
      locale: "fr",
      consent: false,
    });
    expect(noConsent).toEqual({ ok: false, error: "consent_required" });

    const badEmail = await subscribeToNewsletter({
      email: "not-an-email",
      locale: "fr",
      consent: true,
    });
    expect(badEmail).toEqual({ ok: false, error: "invalid_email" });
  });

  it("creates a pending subscription with hashed tokens, confirms via token, and unsubscribes via token", async () => {
    const sub = await subscribeToNewsletter({
      email: "Amina@KiliPay.ci",
      locale: "fr",
      consent: true,
    });

    expect(sub.ok).toBe(true);
    if (!sub.ok) return;

    expect(sub.status).toBe("pending");
    expect(sub._debugTokens?.confirmToken).toBeTruthy();
    expect(sub._debugTokens?.unsubscribeToken).toBeTruthy();

    const stored = __getMemoryNewsletterRecordForTests("amina@kilipay.ci");
    expect(stored?.status).toBe("pending");
    // Raw token is never stored in plain text
    expect(stored?.confirmTokenHash).not.toBe(sub._debugTokens!.confirmToken);
    expect(demoSentEmails.some((e) => e.to === "amina@kilipay.ci")).toBe(true);

    const confirmed = await confirmNewsletterSubscription(sub._debugTokens!.confirmToken);
    expect(confirmed).toEqual({ ok: true, status: "confirmed" });
    expect(__getMemoryNewsletterRecordForTests("amina@kilipay.ci")?.status).toBe("confirmed");

    // Reusing consumed confirm token fails cleanly
    const replay = await confirmNewsletterSubscription(sub._debugTokens!.confirmToken);
    expect(replay.ok).toBe(false);

    // Unsubscribe via token
    const unsub = await unsubscribeNewsletterByToken(sub._debugTokens!.unsubscribeToken);
    expect(unsub).toEqual({ ok: true });
    expect(__getMemoryNewsletterRecordForTests("amina@kilipay.ci")?.status).toBe("unsubscribed");
  });

  it("supports direct email unsubscribe without leaking subscriber existence", async () => {
    await subscribeToNewsletter({
      email: "kofi@agripulse.gh",
      locale: "en",
      consent: true,
    });

    const unsubKnown = await unsubscribeNewsletterByEmail("kofi@agripulse.gh");
    expect(unsubKnown).toEqual({ ok: true });
    expect(__getMemoryNewsletterRecordForTests("kofi@agripulse.gh")?.status).toBe("unsubscribed");

    const unsubUnknown = await unsubscribeNewsletterByEmail("nobody@example.com");
    expect(unsubUnknown).toEqual({ ok: true });
  });
});

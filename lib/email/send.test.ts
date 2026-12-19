import { describe, it, expect, beforeEach } from "vitest";
import { sendPasswordResetEmail, sendPaymentConfirmationEmail } from "./send";
import { demoSentEmails, __resetDemoEmailsForTests } from "../demo/emails";

describe("email send service (demo gateway)", () => {
  beforeEach(() => {
    __resetDemoEmailsForTests();
  });

  it("records a sent password reset email with a working link", async () => {
    const result = await sendPasswordResetEmail("founder@example.com", "fr", {
      resetUrl: "https://aff.example.com/reset?token=abc",
    });
    expect(result.ok).toBe(true);
    expect(demoSentEmails).toHaveLength(1);
    expect(demoSentEmails[0].to).toBe("founder@example.com");
    expect(demoSentEmails[0].text).toContain("https://aff.example.com/reset?token=abc");
  });

  it("renders FR and EN payment confirmation differently", async () => {
    await sendPaymentConfirmationEmail("a@example.com", "fr", { packName: "AFF Diagnostic", amountXof: 50000 });
    await sendPaymentConfirmationEmail("a@example.com", "en", { packName: "AFF Diagnostic", amountXof: 50000 });
    expect(demoSentEmails).toHaveLength(2);
    expect(demoSentEmails[0].subject).toContain("confirmé");
    expect(demoSentEmails[1].subject).toContain("confirmed");
  });
});

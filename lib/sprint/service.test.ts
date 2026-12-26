import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { __resetDemoEmailsForTests, demoSentEmails } from "@/lib/demo/emails";
import { EMAIL_CODE, SPRINT_COHORT, VOUCHER_TTL_HOURS, formatDeadline } from "./config";
import { normalizePhone, parseContact, type SprintContact } from "./contact";
import {
  cancelRegistration,
  confirmPayment,
  getCohortStatus,
  getMyRegistration,
  getSprintOverview,
  listRegistrations,
  register,
  requestPayment,
  resendCode,
  verifyCode,
  type SprintResult,
} from "./service";
import { __resetSprintStoreForTests } from "./store";

const NOW = new Date("2027-01-10T12:00:00Z");
const later = (seconds: number) => new Date(NOW.getTime() + seconds * 1000);

function contact(over: Partial<Record<string, unknown>> = {}): SprintContact {
  const parsed = parseContact({
    firstName: "Awa",
    lastName: "Koné",
    country: "CI",
    phone: "07 00 00 00 00",
    email: "awa@example.com",
    projectName: "Djassa",
    answers: [1, 2, 0, 1, 0, 2, 3],
    ...over,
  });
  if (!parsed.ok) throw new Error(`invalid test contact: ${parsed.fields.join()}`);
  return parsed.contact;
}

function success(result: SprintResult) {
  if (!result.ok) throw new Error(`expected success, got ${result.error}`);
  return result;
}

async function verified(email = "awa@example.com") {
  const started = success(await register(contact({ email }), null, NOW));
  success(await verifyCode(started.token, started.debugCode!, NOW));
  return started.token!;
}

async function awaiting(email: string) {
  const token = await verified(email);
  success(await requestPayment(token, "wave", NOW));
  return (await listRegistrations()).find((r) => r.email === email)!;
}

beforeEach(() => {
  __resetSprintStoreForTests();
  __resetDemoEmailsForTests();
  vi.stubEnv("AFF_WHATSAPP_NUMBER", "2250700000000");
});
afterEach(() => vi.unstubAllEnvs());

describe("Sprint contact details", () => {
  it.each([
    ["CI", "07 00 00 00 00", "+2250700000000"],
    ["CI", "+225 07 00 00 00 00", "+2250700000000"],
    ["CI", "00225 0700000000", "+2250700000000"],
    ["CI", "2250700000000", "+2250700000000"],
    ["FR", "06 12 34 56 78", "+33612345678"],
    ["FR", "+33 6 12 34 56 78", "+33612345678"],
    ["GA", "077 12 34 56", "+24177123456"],
    ["SN", "77 123 45 67", "+221771234567"],
    ["ZZ", "+1 514 555 0100", "+15145550100"],
  ])("normalizes %s %s", (country, raw, expected) => {
    expect(normalizePhone(country, raw)).toBe(expected);
  });

  it.each([
    ["CI", "07 00 00 00"],
    ["CI", "+33 6 12 34 56 78"],
    ["ZZ", "514 555 0100"],
    ["CI", "appelle-moi"],
    ["XX", "0700000000"],
  ])("rejects %s %s", (country, raw) => {
    expect(normalizePhone(country, raw)).toBeNull();
  });

  it("names every invalid field at once", () => {
    const parsed = parseContact({ firstName: " ", lastName: "<b>", country: "CI", phone: "12", email: "awa@" });
    expect(parsed).toEqual({ ok: false, fields: ["firstName", "lastName", "phone", "email"] });
  });
});

describe("Sprint registration", () => {
  it("goes from contact details to a voucher, a quote and a WhatsApp message", async () => {
    const started = success(await register(contact(), null, NOW));
    expect(started.view.status).toBe("email_pending");
    expect(demoSentEmails[0].to).toBe("awa@example.com");
    expect(demoSentEmails[0].text.replaceAll(" ", "")).toContain(started.debugCode);

    expect((await requestPayment(started.token, "wave", NOW)).ok).toBe(false);
    success(await verifyCode(started.token, started.debugCode!, NOW));
    const { view } = success(await requestPayment(started.token, "orange_money", NOW));

    expect(view.status).toBe("awaiting_payment");
    expect(view.voucherCode).toMatch(/^AFF-01-[2-9A-HJKMNP-Z]{6}$/);
    expect(view.voucherDeadline).toBe(formatDeadline(later(VOUCHER_TTL_HOURS * 3600)));

    const url = new URL(view.whatsappUrl!);
    expect(url.origin + url.pathname).toBe("https://wa.me/2250700000000");
    const message = url.searchParams.get("text")!;
    for (const part of [view.voucherCode!, "Awa Koné", "50 000 F CFA", "Orange Money"]) expect(message).toContain(part);

    const quote = demoSentEmails.at(-1)!;
    expect(quote.subject).toContain("devis");
    for (const part of [view.voucherCode!, "Orange Money", "Promo 01", "Awa Koné"]) expect(quote.html).toContain(part);
    expect(view.quoteEmailSent).toBe(true);
  });

  it("keeps one voucher per registration, even when the payment method changes", async () => {
    const token = await verified();
    const first = success(await requestPayment(token, "wave", NOW)).view.voucherCode;
    const sent = demoSentEmails.length;
    expect(success(await requestPayment(token, "wave", later(60))).view.voucherCode).toBe(first);
    expect(demoSentEmails).toHaveLength(sent);
    const changed = success(await requestPayment(token, "moov_money", later(120))).view;
    expect(changed.voucherCode).toBe(first);
    expect(changed.paymentMethod).toBe("moov_money");
    expect(demoSentEmails).toHaveLength(sent + 1);
  });

  it("issues a new voucher once the old one has expired", async () => {
    const token = await verified();
    const first = success(await requestPayment(token, "wave", NOW)).view.voucherCode;
    const after = later(VOUCHER_TTL_HOURS * 3600 + 1);
    const second = success(await requestPayment(token, "wave", after)).view;
    expect(second.voucherCode).not.toBe(first);
    expect(second.voucherExpired).toBe(false);
  });

  it("resumes the same registration when the same address comes back from another device", async () => {
    const token = await verified();
    const voucher = success(await requestPayment(token, "wave", NOW)).view.voucherCode;
    const again = success(await register(contact({ firstName: "Awa Marie" }), null, NOW));
    const resumed = success(await verifyCode(again.token, again.debugCode!, NOW)).view;
    expect(resumed.voucherCode).toBe(voucher);
    expect(resumed.status).toBe("awaiting_payment");
    expect(await listRegistrations()).toHaveLength(1);
    expect(await getMyRegistration(token)).toBeNull();
  });

  it("asks for a new code when the visitor corrects the address", async () => {
    const started = success(await register(contact({ email: "awa@exemple.com" }), null, NOW));
    const fixed = success(await register(contact({ email: "awa@example.com" }), started.token, later(5)));
    expect(fixed.view.email).toBe("awa@example.com");
    expect(fixed.debugCode).not.toBe(started.debugCode);
    expect((await verifyCode(started.token, started.debugCode!, later(6))).ok).toBe(false);
    success(await verifyCode(started.token, fixed.debugCode!, later(7)));
    expect(await listRegistrations()).toHaveLength(1);
  });
});

describe("Sprint e-mail code", () => {
  const wrong = (code: string) => (code === "000000" ? "111111" : "000000");

  it("locks after five wrong guesses, even with the right code", async () => {
    const { token, debugCode } = success(await register(contact(), null, NOW));
    for (let i = 1; i < EMAIL_CODE.maxAttempts; i += 1) {
      expect(await verifyCode(token, wrong(debugCode!), NOW)).toMatchObject({ error: "code_wrong" });
    }
    expect(await verifyCode(token, wrong(debugCode!), NOW)).toMatchObject({ error: "code_locked" });
    expect(await verifyCode(token, debugCode!, NOW)).toMatchObject({ error: "code_locked" });
  });

  it("expires, can be resent after a minute, and stops after five e-mails", async () => {
    const { token, debugCode } = success(await register(contact(), null, NOW));
    expect(await verifyCode(token, debugCode!, later(EMAIL_CODE.ttlMinutes * 60))).toMatchObject({ error: "code_expired" });
    expect(await resendCode(token, later(20))).toMatchObject({ error: "cooldown", retryAfterSeconds: 40 });
    for (let i = 1; i < EMAIL_CODE.maxSends; i += 1) success(await resendCode(token, later(61 * i)));
    expect(await resendCode(token, later(3600))).toMatchObject({ error: "too_many_codes" });
  });

  it("never exposes the code and never fakes an e-mail in production", async () => {
    vi.stubEnv("NODE_ENV", "production");
    expect(await register(contact(), null, NOW)).toMatchObject({ ok: false, error: "email_unavailable" });
    expect(await listRegistrations()).toHaveLength(0);
  });
});

describe("Sprint places", () => {
  it("sells ten places, not eleven, and tells the visitor the cohort is full", async () => {
    const rows = [];
    for (let i = 0; i <= SPRINT_COHORT.places; i += 1) rows.push(await awaiting(`f${i}@example.com`));
    for (const row of rows.slice(0, SPRINT_COHORT.places)) {
      expect(await confirmPayment(row.id, "admin", NOW)).toMatchObject({ ok: true, row: { status: "paid" } });
    }
    expect(await confirmPayment(rows.at(-1)!.id, "admin", NOW)).toEqual({ ok: false, error: "full" });
    expect(await getCohortStatus(NOW)).toMatchObject({ paid: 10, open: false, closedBecause: "full" });
    expect(await register(contact({ email: "late@example.com" }), null, NOW)).toMatchObject({ error: "full" });
  });

  it("confirms a payment once, by e-mail", async () => {
    const row = await awaiting("awa@example.com");
    expect(await confirmPayment(row.id, "admin", NOW)).toMatchObject({ ok: true, row: { confirmationEmailSent: true } });
    expect(demoSentEmails.at(-1)!.subject).toContain("confirmée");
    const sent = demoSentEmails.length;
    expect(await confirmPayment(row.id, "admin", NOW)).toEqual({ ok: false, error: "not_awaiting" });
    expect(await cancelRegistration(row.id, NOW)).toEqual({ ok: false, error: "not_awaiting" });
    expect(demoSentEmails).toHaveLength(sent);
  });

  it("tells the owner what is waiting, what is paid and how much came in", async () => {
    const first = await awaiting("awa@example.com");
    await awaiting("moussa@example.com");
    await confirmPayment(first.id, "admin", NOW);
    expect(await getSprintOverview()).toEqual({ awaiting: 1, paid: 1, revenueXof: SPRINT_COHORT.priceXof });
  });

  it("closes when the first session starts", async () => {
    expect(await register(contact(), null, SPRINT_COHORT.startsAt)).toMatchObject({ error: "closed" });
  });
});

import { createHash, createHmac, randomBytes, randomInt, timingSafeEqual } from "node:crypto";

/** No 0/O, 1/I/L: a voucher must survive being read aloud or typed by hand. */
const VOUCHER_ALPHABET = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";

export function generateVoucherCode(cohort: string): string {
  let suffix = "";
  for (let i = 0; i < 6; i += 1) suffix += VOUCHER_ALPHABET[randomInt(VOUCHER_ALPHABET.length)];
  return `AFF-${cohort}-${suffix}`;
}

export function generateEmailCode(): string {
  return String(randomInt(1_000_000)).padStart(6, "0");
}

function secret(): string {
  const configured = process.env.BETTER_AUTH_SECRET?.trim();
  if (configured) return configured;
  if (process.env.NODE_ENV === "production") {
    throw new Error("BETTER_AUTH_SECRET is not set: refusing to sign Sprint e-mail codes.");
  }
  return "aff-sprint-development-only";
}

/** Keyed hash: six digits alone could be brute-forced from a leaked table. */
export function hashEmailCode(registrationId: string, code: string): string {
  return createHmac("sha256", secret()).update(`${registrationId}:${code}`).digest("hex");
}

export function emailCodeMatches(registrationId: string, code: string, hash: string): boolean {
  const candidate = Buffer.from(hashEmailCode(registrationId, code), "hex");
  const expected = Buffer.from(hash, "hex");
  return candidate.length === expected.length && timingSafeEqual(candidate, expected);
}

export function generateAccessToken(): string {
  return randomBytes(32).toString("base64url");
}

export function hashAccessToken(token: string): string {
  return createHash("sha256").update(`aff-sprint:${token}`).digest("hex");
}

/**
 * Validation of the visitor's contact details. Phone numbers are stored in
 * E.164 because the owner opens WhatsApp conversations from them.
 */
type CountryRule = { dial: string; lengths: number[]; trunkZero?: boolean };

/** `trunkZero`: the national format starts with a 0 that disappears internationally. */
export const SPRINT_COUNTRIES: Record<string, CountryRule> = {
  CI: { dial: "225", lengths: [10] }, // the leading 0 belongs to the number since 2021
  SN: { dial: "221", lengths: [9] },
  ML: { dial: "223", lengths: [8] },
  BF: { dial: "226", lengths: [8] },
  GN: { dial: "224", lengths: [9] },
  TG: { dial: "228", lengths: [8] },
  BJ: { dial: "229", lengths: [8, 10] },
  NE: { dial: "227", lengths: [8] },
  CM: { dial: "237", lengths: [9] },
  GA: { dial: "241", lengths: [8], trunkZero: true },
  FR: { dial: "33", lengths: [9], trunkZero: true },
};
/** Any other country: the visitor types the full international number. */
export const OTHER_COUNTRY = "ZZ";

export function normalizePhone(country: string, raw: string): string | null {
  const trimmed = raw.trim();
  if (!/^[+\d][\d\s().-]*$/.test(trimmed)) return null;
  const international = /^(\+|00)/.test(trimmed);
  let digits = trimmed.replace(/\D/g, "");
  if (trimmed.startsWith("00")) digits = digits.slice(2);

  if (country === OTHER_COUNTRY) {
    return international && digits.length >= 8 && digits.length <= 15 ? `+${digits}` : null;
  }
  const rule = SPRINT_COUNTRIES[country];
  if (!rule) return null;

  // "+225 07 ...", "00225 07 ..." or "225 07 ..." typed next to the country list.
  if (international || digits.length > Math.max(...rule.lengths) + 1) {
    if (!digits.startsWith(rule.dial)) return null;
    digits = digits.slice(rule.dial.length);
  }
  if (rule.trunkZero && digits.startsWith("0")) digits = digits.slice(1);
  return rule.lengths.includes(digits.length) ? `+${rule.dial}${digits}` : null;
}

const EMAIL_RE = /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]{2,}$/;

export function normalizeEmail(raw: string): string | null {
  const email = raw.trim().toLowerCase();
  return email.length <= 254 && EMAIL_RE.test(email) ? email : null;
}

export function normalizeName(raw: string, max = 60): string | null {
  const name = raw.replace(/\s+/g, " ").trim();
  if (!name || name.length > max || !/\p{L}/u.test(name) || /[<>@]|https?:/i.test(name)) return null;
  return name;
}

export function normalizeProjectName(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const name = raw.replace(/[<>]/g, "").replace(/\s+/g, " ").trim().slice(0, 60);
  return name || null;
}

/** The seven AFF Score answers, each 0 to 3. Anything else is dropped rather than stored. */
export function normalizeAnswers(raw: unknown): number[] | null {
  if (!Array.isArray(raw) || raw.length !== 7) return null;
  return raw.every((n) => Number.isInteger(n) && n >= 0 && n <= 3) ? (raw as number[]) : null;
}

export type SprintContactField = "firstName" | "lastName" | "phone" | "email";

export type SprintContact = {
  firstName: string;
  lastName: string;
  country: string;
  phone: string;
  email: string;
  projectName: string | null;
  scoreAnswers: number[] | null;
};

export function parseContact(
  input: Record<string, unknown>,
): { ok: true; contact: SprintContact } | { ok: false; fields: SprintContactField[] } {
  const str = (key: string) => (typeof input[key] === "string" ? (input[key] as string) : "");
  const country = str("country");
  const firstName = normalizeName(str("firstName"));
  const lastName = normalizeName(str("lastName"));
  const phone = normalizePhone(country, str("phone"));
  const email = normalizeEmail(str("email"));

  const fields: SprintContactField[] = [];
  if (!firstName) fields.push("firstName");
  if (!lastName) fields.push("lastName");
  if (!phone) fields.push("phone");
  if (!email) fields.push("email");
  if (!firstName || !lastName || !phone || !email) return { ok: false, fields };

  return {
    ok: true,
    contact: {
      firstName,
      lastName,
      country,
      phone,
      email,
      projectName: normalizeProjectName(input.projectName),
      scoreAnswers: normalizeAnswers(input.answers),
    },
  };
}

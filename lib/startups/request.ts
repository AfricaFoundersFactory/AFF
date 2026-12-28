import { normalizeEmail, normalizeName } from "@/lib/sprint/contact";
import { STARTUP_OFFERS, type OfferKey } from "@/lib/site/startups";

/** Validation of the request form of /fr/startups. Shared by the form and the API. */
export const CUSTOMER_RANGES = {
  few: "Moins de 10 clients",
  some: "10 à 100 clients",
  many: "Plus de 100 clients",
} as const;

export type StartupRequest = {
  offer: OfferKey;
  name: string;
  email: string;
  whatsapp: string | null;
  startup: string;
  customers: keyof typeof CUSTOMER_RANGES;
};

export type StartupField = "name" | "email" | "whatsapp" | "startup" | "customers";

export function parseStartupRequest(
  input: Record<string, unknown>,
): { ok: true; request: StartupRequest } | { ok: false; fields: StartupField[] } {
  const str = (key: string) => (typeof input[key] === "string" ? (input[key] as string) : "");
  const offer: OfferKey = Object.hasOwn(STARTUP_OFFERS, str("offer")) ? (str("offer") as OfferKey) : "diagnostic";
  const name = normalizeName(str("name"), 90);
  const email = normalizeEmail(str("email"));
  const startup = str("startup").replace(/[<>]/g, "").replace(/\s+/g, " ").trim().slice(0, 300);
  const customers = Object.hasOwn(CUSTOMER_RANGES, str("customers")) ? (str("customers") as StartupRequest["customers"]) : null;

  // Optional and free-form: the owner reads it, no message is ever sent to it automatically.
  const typed = str("whatsapp").trim();
  const digits = typed.replace(/\D/g, "");
  const whatsappOk = !typed || (/^[+\d][\d\s().-]*$/.test(typed) && digits.length >= 8 && digits.length <= 15);

  const fields: StartupField[] = [];
  if (!name) fields.push("name");
  if (!email) fields.push("email");
  if (!whatsappOk) fields.push("whatsapp");
  if (startup.length < 10) fields.push("startup");
  if (!customers) fields.push("customers");
  if (!name || !email || !whatsappOk || !customers || startup.length < 10) return { ok: false, fields };
  return { ok: true, request: { offer, name, email, whatsapp: typed || null, startup, customers } };
}

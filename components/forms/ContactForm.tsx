"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { TextField } from "./TextField";
import { TextAreaField } from "./TextAreaField";
import { Button } from "@/components/ui/Button";
import { submitContactForm } from "@/lib/actions/contact";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function ContactForm({
  contactEmail = "contact@africafoundersfactory.com",
  initialSubject = "",
  initialMessage = "",
}: {
  contactEmail?: string;
  initialSubject?: string;
  initialMessage?: string;
}) {
  const t = useTranslations("about.contact");
  const [form, setForm] = useState({
    name: "",
    email: "",
    organization: "",
    subject: initialSubject,
    message: initialMessage,
    consent: false,
    honeypot: "",
  });

  const [status, setStatus] = useState<
    "idle" | "loading" | "success" | "validation" | "rate_limited" | "send_failed"
  >("idle");

  const isValid =
    form.name.trim() !== "" &&
    EMAIL_RE.test(form.email.trim()) &&
    form.subject.trim() !== "" &&
    form.message.trim() !== "" &&
    form.consent;

  const setField =
    (key: "name" | "email" | "organization" | "subject" | "message" | "honeypot") =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setForm((f) => ({ ...f, [key]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!isValid) {
      setStatus("validation");
      return;
    }

    setStatus("loading");
    try {
      const result = await submitContactForm(form);
      setStatus(result.ok ? "success" : result.error);
    } catch {
      setStatus("send_failed");
    }
  };

  if (status === "success") {
    return (
      <div className="rounded-2xl border border-aff-line bg-aff-bg2 p-8 text-left sm:p-10">
        <h3 className="mb-2.5 font-heading text-xl font-semibold text-aff-text">
          {t("successTitle")}
        </h3>
        <p className="max-w-[58ch] text-[15px] leading-relaxed text-aff-muted">
          {t("successBody")}
        </p>
      </div>
    );
  }

  const directMailto = `mailto:${contactEmail}?subject=${encodeURIComponent(
    form.subject || "Contact AFF",
  )}&body=${encodeURIComponent(form.message)}`;

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="rounded-2xl border border-aff-line bg-aff-bg2 p-6 text-left sm:p-10"
    >
      {initialSubject ? (
        <div className="mb-6 rounded-[var(--radius-aff-sm)] border border-aff-line bg-aff-bg3/60 px-4 py-3 text-sm text-aff-text">
          {t("prefillNotice")}
        </div>
      ) : null}

      {/* Hidden honeypot field against automated spam */}
      <div aria-hidden="true" className="hidden">
        <label htmlFor="contact-website-hp">Website</label>
        <input
          id="contact-website-hp"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={form.honeypot}
          onChange={setField("honeypot")}
        />
      </div>

      <div className="flex flex-col gap-[18px]">
        <div className="flex flex-col gap-[18px] sm:flex-row">
          <div className="flex-1">
            <TextField
              id="contact-name"
              label={t("fullName")}
              required
              value={form.name}
              onChange={setField("name")}
              autoComplete="name"
            />
          </div>
          <div className="flex-1">
            <TextField
              id="contact-email"
              label={t("email")}
              type="email"
              required
              value={form.email}
              onChange={setField("email")}
              autoComplete="email"
            />
          </div>
        </div>

        <TextField
          id="contact-organization"
          label={t("organization")}
          value={form.organization}
          onChange={setField("organization")}
          autoComplete="organization"
        />

        <TextField
          id="contact-subject"
          label={t("subject")}
          required
          value={form.subject}
          onChange={setField("subject")}
        />

        <TextAreaField
          id="contact-message"
          label={t("message")}
          required
          rows={5}
          value={form.message}
          onChange={setField("message")}
        />

        <label
          htmlFor="contact-consent"
          className="flex items-start gap-3 text-[13.5px] leading-relaxed text-aff-muted"
        >
          <input
            id="contact-consent"
            type="checkbox"
            checked={form.consent}
            onChange={(e) => setForm((f) => ({ ...f, consent: e.target.checked }))}
            className="mt-1 h-4 w-4 flex-shrink-0 rounded border-aff-line bg-aff-bg accent-aff-cta-bg"
          />
          <span>{t("consent")}</span>
        </label>
      </div>

      {status === "validation" ? (
        <p role="alert" className="mt-5 text-sm text-aff-orange-text">
          {t("errorValidation")}
        </p>
      ) : null}

      {status === "rate_limited" ? (
        <p role="alert" className="mt-5 text-sm text-aff-orange-text">
          {t("errorRateLimited")}
        </p>
      ) : null}

      {status === "send_failed" ? (
        <p role="alert" className="mt-5 text-sm text-aff-orange-text">
          {t("errorSendFailed")}{" "}
          <a href={directMailto} className="underline">
            {contactEmail}
          </a>
        </p>
      ) : null}

      <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Button type="submit" block className="sm:w-auto" disabled={status === "loading"}>
          {status === "loading" ? t("sending") : t("send")}
        </Button>
        <a
          href={directMailto}
          className="text-xs font-medium text-aff-muted underline underline-offset-2 hover:text-aff-accent"
        >
          {t("emailLabel")} {contactEmail}
        </a>
      </div>
    </form>
  );
}

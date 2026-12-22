"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/Button";
import { subscribeNewsletterAction } from "@/lib/actions/newsletter";
import type { NewsletterLocale } from "@/lib/services/newsletter";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function NewsletterForm() {
  const t = useTranslations("newsletterBand");
  const locale = (useLocale() === "en" ? "en" : "fr") as NewsletterLocale;

  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [honeypot, setHoneypot] = useState("");
  const [state, setState] = useState<
    | { kind: "idle" }
    | { kind: "loading" }
    | { kind: "success"; mode: "email_sent" | "recorded" | "already_confirmed" }
    | { kind: "error"; code: "invalid_email" | "consent_required" | "rate_limited" | "server_error" }
  >({ kind: "idle" });

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const cleaned = email.trim();
    if (!EMAIL_RE.test(cleaned)) {
      setState({ kind: "error", code: "invalid_email" });
      return;
    }
    if (!consent) {
      setState({ kind: "error", code: "consent_required" });
      return;
    }

    setState({ kind: "loading" });
    const result = await subscribeNewsletterAction({
      email: cleaned,
      locale,
      consent,
      honeypot,
    });

    if (!result.ok) {
      setState({ kind: "error", code: result.error });
      return;
    }

    if (result.status === "confirmed") {
      setState({ kind: "success", mode: "already_confirmed" });
    } else if (result.confirmationEmailSent) {
      setState({ kind: "success", mode: "email_sent" });
    } else {
      setState({ kind: "success", mode: "recorded" });
    }
    setEmail("");
    setConsent(false);
  }

  if (state.kind === "success") {
    const message =
      state.mode === "already_confirmed"
        ? t("successAlreadyConfirmed")
        : state.mode === "email_sent"
          ? t("successEmailSent")
          : t("successRecorded");

    return (
      <div
        role="status"
        className="mt-5 rounded-[var(--radius-aff-md)] border border-aff-line bg-aff-bg px-4 py-4 text-left text-sm leading-relaxed text-aff-text"
      >
        {message}
      </div>
    );
  }

  const errorMessage =
    state.kind === "error"
      ? state.code === "invalid_email"
        ? t("errorInvalidEmail")
        : state.code === "consent_required"
          ? t("errorConsentRequired")
          : state.code === "rate_limited"
            ? t("errorRateLimited")
            : t("errorServer")
      : null;

  return (
    <form onSubmit={onSubmit} noValidate className="mt-5 flex flex-col gap-3.5 text-left">
      <div aria-hidden="true" className="hidden">
        <label htmlFor="nl-company-hp">Company URL</label>
        <input
          id="nl-company-hp"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
        />
      </div>

      <div className="flex flex-col gap-2.5 sm:flex-row">
        <label htmlFor="aff-newsletter-email" className="sr-only">
          {t("emailLabel")}
        </label>
        <input
          id="aff-newsletter-email"
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder={t("emailPlaceholder")}
          className="flex-1 rounded-[var(--radius-aff-sm)] border border-aff-line bg-aff-bg px-4 py-3 text-[14.5px] text-aff-text placeholder:text-aff-muted focus:border-aff-accent"
        />
        <Button
          type="submit"
          disabled={state.kind === "loading"}
          className="px-5 py-3 text-sm sm:w-auto"
        >
          {state.kind === "loading" ? t("submitting") : t("submitCta")}
        </Button>
      </div>

      <label
        htmlFor="aff-newsletter-consent"
        className="flex items-start gap-2.5 text-xs leading-relaxed text-aff-muted"
      >
        <input
          id="aff-newsletter-consent"
          type="checkbox"
          checked={consent}
          onChange={(e) => setConsent(e.target.checked)}
          className="mt-0.5 h-4 w-4 flex-shrink-0 rounded border-aff-line bg-aff-bg accent-aff-cta-bg"
        />
        <span>
          {t("consentLabel")}{" "}
          <Link
            href="/privacy#newsletter"
            className="text-aff-muted underline underline-offset-2 hover:text-aff-accent"
          >
            {t("privacyLinkLabel")}
          </Link>
          {" · "}
          <Link
            href="/newsletter/unsubscribe"
            className="text-aff-muted underline underline-offset-2 hover:text-aff-accent"
          >
            {t("unsubscribeLinkLabel")}
          </Link>
        </span>
      </label>

      {errorMessage ? (
        <p role="alert" className="text-xs font-medium text-aff-orange-text">
          {errorMessage}
        </p>
      ) : null}
    </form>
  );
}

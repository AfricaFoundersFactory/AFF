"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Button, ButtonLink } from "@/components/ui/Button";
import { unsubscribeNewsletterAction } from "@/lib/actions/newsletter";

export function NewsletterUnsubscribeForm({ initialDone = false }: { initialDone?: boolean }) {
  const t = useTranslations("newsletterPages.unsubscribe");
  const [email, setEmail] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [status, setStatus] = useState<
    "idle" | "loading" | "done" | "invalid_email" | "rate_limited"
  >(initialDone ? "done" : "idle");

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("loading");
    const res = await unsubscribeNewsletterAction({ email, honeypot });
    if (res.ok) {
      setStatus("done");
    } else if (res.error === "rate_limited") {
      setStatus("rate_limited");
    } else {
      setStatus("invalid_email");
    }
  }

  if (status === "done") {
    return (
      <div className="rounded-[var(--radius-aff-lg)] border border-aff-line bg-aff-bg2 p-7 text-left sm:p-9">
        <h2 className="mb-2.5 font-heading text-xl font-semibold text-aff-text">
          {t("doneTitle")}
        </h2>
        <p className="mb-6 max-w-[54ch] text-[15px] leading-relaxed text-aff-muted">
          {t("doneBody")}
        </p>
        <ButtonLink href="/" variant="secondary">
          {t("backHome")}
        </ButtonLink>
      </div>
    );
  }

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className="rounded-[var(--radius-aff-lg)] border border-aff-line bg-aff-bg2 p-7 text-left sm:p-9"
    >
      <div aria-hidden="true" className="hidden">
        <input
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
        />
      </div>

      <label
        htmlFor="unsubscribe-email"
        className="mb-2 block text-[13px] font-semibold text-aff-muted"
      >
        {t("emailLabel")}
      </label>
      <input
        id="unsubscribe-email"
        type="email"
        required
        autoComplete="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="you@email.com"
        className="w-full rounded-[var(--radius-aff-sm)] border border-aff-line bg-aff-bg px-4 py-3 text-[15px] text-aff-text placeholder:text-aff-muted focus:border-aff-accent"
      />

      {status === "invalid_email" ? (
        <p role="alert" className="mt-3 text-xs font-medium text-aff-orange-text">
          {t("errorInvalidEmail")}
        </p>
      ) : null}
      {status === "rate_limited" ? (
        <p role="alert" className="mt-3 text-xs font-medium text-aff-orange-text">
          {t("errorRateLimited")}
        </p>
      ) : null}

      <div className="mt-6">
        <Button type="submit" disabled={status === "loading"}>
          {status === "loading" ? t("submitting") : t("submitCta")}
        </Button>
      </div>
    </form>
  );
}

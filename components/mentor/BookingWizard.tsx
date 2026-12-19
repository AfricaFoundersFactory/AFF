"use client";

import { useState, useTransition } from "react";
import { useRouter, Link } from "@/i18n/navigation";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import {
  setBookingObjectiveAction,
  selectSlotAndCheckoutAction,
} from "@/lib/actions/bookings";

type Strings = {
  step1Label: string;
  step1Title: string;
  step1Help: string;
  step1Placeholder: string;
  step1Continue: string;
  step2Label: string;
  step2Title: string;
  step2Help: string;
  step2Pay: string;
  priceLabel: string;
  timeLabel: string;
  mentorNote: string;
  legalConsent: string;
  termsLabel: string;
  privacyLabel: string;
};

/** Splits a "...{terms}...{privacy}..." string into real inline links. */
function renderLegalConsent(template: string, termsLabel: string, privacyLabel: string) {
  const parts = template.split(/(\{terms\}|\{privacy\})/);
  return parts.map((part, i) => {
    if (part === "{terms}") {
      return (
        <Link key={i} href="/terms" className="underline hover:text-aff-accent">
          {termsLabel}
        </Link>
      );
    }
    if (part === "{privacy}") {
      return (
        <Link key={i} href="/privacy" className="underline hover:text-aff-accent">
          {privacyLabel}
        </Link>
      );
    }
    return <span key={i}>{part}</span>;
  });
}

type Props = {
  bookingId: string;
  locale: string;
  packName: string;
  priceLabel: string;
  timeLabel: string | null;
  slotOptions: { value: string; label: string }[];
  strings: Strings;
};

export function BookingWizard({ bookingId, locale, packName, priceLabel, timeLabel, slotOptions, strings }: Props) {
  const router = useRouter();
  const [step, setStep] = useState<1 | 2>(1);
  const [objective, setObjective] = useState("");
  const [slot, setSlot] = useState(slotOptions[0]?.value ?? "");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleContinue() {
    if (!objective.trim()) return;
    setError(null);
    startTransition(async () => {
      const result = await setBookingObjectiveAction(bookingId, objective);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setStep(2);
    });
  }

  function handlePay() {
    if (!slot) return;
    setError(null);
    startTransition(async () => {
      const result = await selectSlotAndCheckoutAction(bookingId, slot, locale);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      if (result.redirectUrl.startsWith("http")) {
        window.location.href = result.redirectUrl;
      } else {
        router.push(result.redirectUrl);
      }
    });
  }

  return (
    <div className="mx-auto max-w-xl">
      <Card padding="lg">
        <div className="mb-5 flex items-center justify-between">
          <span className="font-heading text-sm font-semibold text-aff-text">{packName}</span>
          <span className="text-[12.5px] font-medium text-aff-accent">
            {step === 1 ? strings.step1Label : strings.step2Label}
          </span>
        </div>

        {step === 1 ? (
          <>
            <h1 className="mb-2 font-heading text-xl font-semibold text-aff-text">{strings.step1Title}</h1>
            <p className="mb-5 text-sm leading-relaxed text-aff-muted">{strings.step1Help}</p>
            <textarea
              value={objective}
              onChange={(e) => setObjective(e.target.value)}
              placeholder={strings.step1Placeholder}
              rows={4}
              className="w-full rounded-[var(--radius-aff-sm)] border border-aff-line bg-aff-bg px-4 py-3 text-[14.5px] text-aff-text outline-none focus-visible:ring-2 focus-visible:ring-aff-violet"
            />
            {error ? <p className="mt-2 text-sm text-aff-orange-text">{error}</p> : null}
            <Button
              className="mt-6"
              block
              disabled={!objective.trim() || isPending}
              onClick={handleContinue}
            >
              {strings.step1Continue}
            </Button>
          </>
        ) : (
          <>
            <h1 className="mb-2 font-heading text-xl font-semibold text-aff-text">{strings.step2Title}</h1>
            <p className="mb-5 text-sm leading-relaxed text-aff-muted">{strings.step2Help}</p>

            <div className="mb-6 grid gap-2">
              {slotOptions.map((option) => (
                <label
                  key={option.value}
                  className="flex cursor-pointer items-center gap-3 rounded-[var(--radius-aff-sm)] border border-aff-line px-4 py-3 text-[14.5px] text-aff-text has-[:checked]:border-aff-violet has-[:checked]:bg-aff-accent-soft"
                >
                  <input
                    type="radio"
                    name="slot"
                    value={option.value}
                    checked={slot === option.value}
                    onChange={() => setSlot(option.value)}
                    className="accent-[var(--color-aff-violet)]"
                  />
                  {option.label}
                </label>
              ))}
            </div>

            <div className="mb-6 rounded-[var(--radius-aff-sm)] border border-aff-line bg-aff-bg px-4 py-3 text-sm">
              <div className="flex items-center justify-between py-1">
                <span className="text-aff-muted">{strings.priceLabel}</span>
                <span className="font-serif text-lg text-aff-text">{priceLabel}</span>
              </div>
              {timeLabel ? (
                <div className="flex items-center justify-between py-1">
                  <span className="text-aff-muted">{strings.timeLabel}</span>
                  <span className="text-aff-text">{timeLabel}</span>
                </div>
              ) : null}
              <p className="mt-2 text-[12.5px] leading-relaxed text-aff-muted">{strings.mentorNote}</p>
            </div>

            {error ? <p className="mb-3 text-sm text-aff-orange-text">{error}</p> : null}
            <p className="mb-3 text-[12.5px] leading-relaxed text-aff-muted">
              {renderLegalConsent(strings.legalConsent, strings.termsLabel, strings.privacyLabel)}
            </p>
            <Button block disabled={!slot || isPending} onClick={handlePay}>
              {strings.step2Pay}
            </Button>
          </>
        )}
      </Card>
    </div>
  );
}

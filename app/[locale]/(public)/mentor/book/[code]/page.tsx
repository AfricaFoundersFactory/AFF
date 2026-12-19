import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { Link } from "@/i18n/navigation";
import { Container } from "@/components/ui/Container";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { getSession } from "@/lib/auth/session";
import { getMentorPack, isBookableCode } from "@/lib/mentor/catalog";
import { getOrCreateDraftBooking } from "@/lib/services/bookings";
import { BookingWizard } from "@/components/mentor/BookingWizard";
import { canAcceptRealPayments } from "@/lib/payments/gateway";

type Pack = { name: string; price: string; code: string };

function upcomingSlotOptions(locale: string): { value: string; label: string }[] {
  const formatter = new Intl.DateTimeFormat(locale, {
    weekday: "long",
    day: "numeric",
    month: "long",
    hour: "2-digit",
    minute: "2-digit",
  });
  const now = new Date();
  const options: { value: string; label: string }[] = [];
  const hours = [10, 15];
  let dayOffset = 2;
  while (options.length < 4) {
    const date = new Date(now);
    date.setDate(date.getDate() + dayOffset);
    for (const hour of hours) {
      if (options.length >= 4) break;
      date.setHours(hour, 0, 0, 0);
      options.push({ value: date.toISOString(), label: formatter.format(date) });
    }
    dayOffset += 1;
  }
  return options;
}

export default async function BookMentorPackPage({
  params,
}: {
  params: Promise<{ locale: string; code: string }>;
}) {
  const { locale, code } = await params;
  setRequestLocale(locale as Locale);

  if (!isBookableCode(code)) notFound();
  const pack = getMentorPack(code);
  if (!pack) notFound();

  const t = await getTranslations("mentor.booking");
  const tm = await getTranslations("mentor");
  const catalog = tm.raw("catalog") as Pack[];
  const display = catalog.find((item) => item.code === code);

  const session = await getSession();
  if (!session) {
    return (
      <Container narrow className="py-20 text-center">
        <Card padding="lg" className="mx-auto max-w-md">
          <h1 className="mb-3 font-heading text-xl font-semibold text-aff-text">
            {t("signInRequired.title")}
          </h1>
          <p className="mb-6 text-sm leading-relaxed text-aff-muted">{t("signInRequired.body")}</p>
          <ButtonLink href={`/sign-in?next=/mentor/book/${code}`} block>
            {t("signInRequired.cta")}
          </ButtonLink>
        </Card>
      </Container>
    );
  }

  // Launch safety rail: V1 can ship with no real CinetPay/Stripe
  // credentials, but the public booking flow must then say so plainly
  // rather than let anyone reach a checkout button that "succeeds" for
  // free — the demo gateway must never be reachable as a real public
  // payment path in production.
  if (!canAcceptRealPayments("cinetpay")) {
    return (
      <Container narrow className="py-20 text-center">
        <Card padding="lg" className="mx-auto max-w-md">
          <h1 className="mb-3 font-heading text-xl font-semibold text-aff-text">
            {display?.name ?? pack.code}
          </h1>
          <p className="mb-6 text-sm leading-relaxed text-aff-muted">
            {t("paymentsNotYetAvailable.body")}
          </p>
          <ButtonLink href="/mentor" block>
            {t("paymentsNotYetAvailable.cta")}
          </ButtonLink>
        </Card>
      </Container>
    );
  }

  const booking = await getOrCreateDraftBooking(session.user.id, pack.code);

  return (
    <Container narrow className="py-16 sm:py-20">
      <div className="mb-6">
        <Link href="/mentor" className="text-[13px] font-medium text-aff-muted hover:text-aff-accent">
          ← {tm("hero.eyebrow")}
        </Link>
      </div>
      <BookingWizard
        bookingId={booking.id}
        locale={locale}
        packName={display?.name ?? pack.code}
        priceLabel={display?.price ?? String(pack.priceXof)}
        timeLabel={pack.hoursBudgetMax ? `~${pack.hoursBudgetMax}h` : null}
        slotOptions={upcomingSlotOptions(locale)}
        strings={{
          step1Label: t("step1.label"),
          step1Title: t("step1.title"),
          step1Help: t("step1.help"),
          step1Placeholder: t("step1.placeholder"),
          step1Continue: t("step1.continue"),
          step2Label: t("step2.label"),
          step2Title: t("step2.title"),
          step2Help: t("step2.help"),
          step2Pay: t("step2.pay"),
          priceLabel: t("summary.priceLabel"),
          timeLabel: t("summary.timeLabel"),
          mentorNote: t("summary.mentorNote"),
          legalConsent: t.raw("step2.legalConsent") as string,
          termsLabel: t("step2.termsLabel"),
          privacyLabel: t("step2.privacyLabel"),
        }}
      />
    </Container>
  );
}

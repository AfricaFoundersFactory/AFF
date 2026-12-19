import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { Container } from "@/components/ui/Container";
import { Card } from "@/components/ui/Card";
import { ButtonLink } from "@/components/ui/Button";
import { StatusPill } from "@/components/ui/StatusPill";
import { getSession } from "@/lib/auth/session";
import { getBooking } from "@/lib/services/bookings";
import { getPaymentById } from "@/lib/services/payments";

export default async function BookingConfirmationPage({
  params,
}: {
  params: Promise<{ locale: string; bookingId: string }>;
}) {
  const { locale, bookingId } = await params;
  setRequestLocale(locale as Locale);

  const session = await getSession();
  if (!session) notFound();

  const booking = await getBooking(bookingId);
  if (!booking || booking.userId !== session.user.id) notFound();

  const payment = booking.paymentId ? await getPaymentById(booking.paymentId) : null;
  const t = await getTranslations("mentor.booking.confirmation");

  const succeeded = payment?.status === "succeeded";
  const failed = payment?.status === "failed";

  return (
    <Container narrow className="py-20">
      <Card padding="lg" className="mx-auto max-w-lg text-center">
        <div className="mb-4 flex justify-center">
          <StatusPill tone={succeeded ? "accent" : failed ? "highlight" : "neutral"}>
            {succeeded ? t("succeededTitle") : failed ? t("failedTitle") : t("pendingTitle")}
          </StatusPill>
        </div>
        <p className="mb-6 text-sm leading-relaxed text-aff-muted">
          {succeeded ? t("succeededBody") : failed ? t("failedBody") : t("pendingBody")}
        </p>

        {succeeded ? (
          <div className="mb-6 rounded-[var(--radius-aff-sm)] border border-aff-line bg-aff-bg px-5 py-4 text-left">
            <h2 className="mb-1.5 font-heading text-sm font-semibold text-aff-text">{t("prepTitle")}</h2>
            <p className="text-[13px] leading-relaxed text-aff-muted">{t("prepBody")}</p>
          </div>
        ) : null}

        <ButtonLink href="/dashboard" block>
          {t("backToDashboard")}
        </ButtonLink>
      </Card>
    </Container>
  );
}

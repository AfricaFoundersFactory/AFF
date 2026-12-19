import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { Container } from "@/components/ui/Container";
import { Card } from "@/components/ui/Card";
import { getSession } from "@/lib/auth/session";
import { getBooking } from "@/lib/services/bookings";
import { getPaymentById } from "@/lib/services/payments";
import { isGatewayConfigured } from "@/lib/payments/gateway";
import { DemoCheckoutActions } from "@/components/mentor/DemoCheckoutActions";

/**
 * Demo-only simulated provider screen (lib/payments/demo-gateway.ts). Hard
 * 404s the moment a real provider is configured — this page must never be
 * reachable once CinetPay/Stripe credentials exist, since it lets a
 * signed-in user flip their own payment to "succeeded" with no real money
 * moving.
 */
export default async function DemoCheckoutPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string; bookingId: string }>;
  searchParams: Promise<{ ref?: string }>;
}) {
  const { locale, bookingId } = await params;
  const { ref } = await searchParams;
  setRequestLocale(locale as Locale);

  const session = await getSession();
  if (!session) notFound();

  const booking = await getBooking(bookingId);
  if (!booking || booking.userId !== session.user.id || !booking.paymentId || !ref) notFound();

  const payment = await getPaymentById(booking.paymentId);
  if (!payment || payment.providerRef !== ref) notFound();
  if (isGatewayConfigured(payment.provider)) notFound();

  const t = await getTranslations("mentor.booking.demoCheckout");

  return (
    <Container narrow className="py-20">
      <Card padding="lg" className="mx-auto max-w-md border-dashed border-aff-orange/50">
        <div className="mb-3 inline-block rounded-full bg-aff-orange/12 px-3 py-1 text-[11.5px] font-semibold uppercase tracking-[0.08em] text-aff-orange-text">
          Demo
        </div>
        <h1 className="mb-3 font-heading text-xl font-semibold text-aff-text">{t("title")}</h1>
        <p className="mb-6 text-sm leading-relaxed text-aff-muted">{t("body")}</p>
        <DemoCheckoutActions
          bookingId={bookingId}
          providerRef={ref}
          succeedLabel={t("succeed")}
          failLabel={t("fail")}
        />
      </Card>
    </Container>
  );
}

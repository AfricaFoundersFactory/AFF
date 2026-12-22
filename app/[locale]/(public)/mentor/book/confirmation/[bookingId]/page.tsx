import { redirect } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";

export default async function LegacyBookingConfirmationRedirect({
  params,
}: {
  params: Promise<{ locale: string; bookingId: string }>;
}) {
  const { locale } = await params;
  redirect({ href: "/mentor#catalogue", locale: (locale === "en" ? "en" : "fr") as Locale });
}

import { redirect } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";

/**
 * Legacy self-serve pack checkout routes (/mentor/book/[code]) redirect to
 * the unified 6-offer AFF Mentor catalog where commercial reservations run
 * via WhatsApp (with functional email fallback). Underlying BookingWizard and
 * payment services remain preserved in components/mentor/ and lib/payments/.
 */
export default async function LegacyBookMentorPackRedirect({
  params,
}: {
  params: Promise<{ locale: string; code: string }>;
}) {
  const { locale } = await params;
  redirect({ href: "/mentor#catalogue", locale: (locale === "en" ? "en" : "fr") as Locale });
}

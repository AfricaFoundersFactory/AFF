import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { Container } from "@/components/ui/Container";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { Card } from "@/components/ui/Card";
import { ButtonLink } from "@/components/ui/Button";
import { confirmNewsletterSubscription } from "@/lib/services/newsletter";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "metadata.newsletterConfirm" });
  return {
    title: t("title"),
    description: t("description"),
    robots: { index: false, follow: false },
  };
}

export default async function NewsletterConfirmPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ token?: string }>;
}) {
  const { locale } = await params;
  const { token } = await searchParams;
  setRequestLocale(locale as Locale);
  const t = await getTranslations("newsletterPages.confirm");

  const outcome = token ? await confirmNewsletterSubscription(token) : { ok: false };

  return (
    <Container narrow className="py-16 sm:py-24">
      <Card padding="lg" className="max-w-xl text-left">
        <Eyebrow>{t("eyebrow")}</Eyebrow>
        <h1 className="mb-3 font-heading text-2xl font-semibold text-aff-text sm:text-[30px]">
          {outcome.ok ? t("successTitle") : t("invalidTitle")}
        </h1>
        <p className="mb-7 max-w-[56ch] text-[15px] leading-relaxed text-aff-muted">
          {outcome.ok ? t("successBody") : t("invalidBody")}
        </p>
        <ButtonLink href="/resources">{t("backCta")}</ButtonLink>
      </Card>
    </Container>
  );
}

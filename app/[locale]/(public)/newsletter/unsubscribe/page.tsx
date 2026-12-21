import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { Container } from "@/components/ui/Container";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { unsubscribeNewsletterByToken } from "@/lib/services/newsletter";
import { NewsletterUnsubscribeForm } from "@/components/layout/NewsletterUnsubscribeForm";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "metadata.newsletterUnsubscribe" });
  return {
    title: t("title"),
    description: t("description"),
    robots: { index: false, follow: false },
  };
}

export default async function NewsletterUnsubscribePage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ token?: string; done?: string }>;
}) {
  const { locale } = await params;
  const { token, done } = await searchParams;
  setRequestLocale(locale as Locale);
  const t = await getTranslations("newsletterPages.unsubscribe");

  let tokenSucceeded = done === "1";
  if (token) {
    const res = await unsubscribeNewsletterByToken(token);
    tokenSucceeded = res.ok;
  }

  return (
    <Container narrow className="py-16 sm:py-24">
      <div className="mb-8 max-w-xl text-left">
        <Eyebrow>{t("eyebrow")}</Eyebrow>
        <h1 className="mb-3 font-heading text-[26px] font-semibold text-aff-text sm:text-[34px]">
          {t("title")}
        </h1>
        <p className="max-w-[56ch] text-[15px] leading-relaxed text-aff-muted">
          {t("body")}
        </p>
      </div>

      <div className="max-w-xl">
        <NewsletterUnsubscribeForm initialDone={tokenSucceeded} />
      </div>
    </Container>
  );
}

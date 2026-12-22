import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { Container } from "@/components/ui/Container";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { Card } from "@/components/ui/Card";
import { ButtonLink } from "@/components/ui/Button";
import {
  OfferCatalogGrid,
  type OfferCtaStrings,
  type OfferDisplayItem,
} from "@/components/mentor/OfferCatalogGrid";
import { resolveOfferBookingChannel, type OfferBookingLocale } from "@/lib/mentor/whatsapp";

type ExpertDomain = { title: string; description: string };

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "metadata.mentor" });
  return {
    title: t("title"),
    description: t("description"),
    alternates: {
      canonical: `/${locale}/mentor`,
      languages: { fr: "/fr/mentor", en: "/en/mentor" },
    },
  };
}

export default async function MentorPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  const typedLocale: OfferBookingLocale = locale === "en" ? "en" : "fr";

  const t = await getTranslations("mentor");
  const offers = t.raw("offers") as OfferDisplayItem[];
  const ctaStrings = t.raw("ctas") as OfferCtaStrings;
  const expertDomains = t.raw("expertPackDomains.domains") as ExpertDomain[];
  const expertPackChannel = resolveOfferBookingChannel("AFF_EXPERT_PACK", typedLocale);
  const expertCtaLabel =
    expertPackChannel.mode === "whatsapp"
      ? ctaStrings.whatsappCustom
      : ctaStrings.emailCustom;

  return (
    <>
      <section className="border-b border-aff-line py-16 sm:py-24">
        <Container>
          <div className="grid gap-8 lg:grid-cols-12 lg:items-end lg:gap-12">
            <div className="lg:col-span-6">
              <Eyebrow>{t("hero.eyebrow")}</Eyebrow>
              <h1 className="max-w-xl font-heading text-[30px] font-semibold leading-[1.2] tracking-[-0.01em] text-aff-text sm:text-[44px]">
                {t("hero.headline")}
              </h1>
            </div>
            <div className="lg:col-span-6">
              <p className="max-w-[60ch] text-left text-[15.5px] leading-relaxed text-aff-muted sm:text-lg sm:leading-[1.68]">
                {t("hero.body")}
              </p>
            </div>
          </div>

          <div className="mt-10 rounded-[var(--radius-aff-md)] border border-aff-line bg-aff-bg2 p-5 text-left sm:p-6">
            <h2 className="font-heading text-sm font-semibold text-aff-text sm:text-base">
              {t("bookingNotice.title")}
            </h2>
            <p className="mt-1.5 max-w-[82ch] text-sm leading-relaxed text-aff-muted">
              {t("bookingNotice.body")}
            </p>
          </div>
        </Container>
      </section>

      <section id="catalogue" className="py-16 sm:py-24">
        <Container>
          <div className="mb-10 max-w-2xl text-left sm:mb-14">
            <h2 className="font-heading text-2xl font-semibold text-aff-text sm:text-[32px]">
              {t("catalogHeadline")}
            </h2>
            <p className="mt-2.5 text-[15px] leading-relaxed text-aff-muted sm:text-base">
              {t("catalogSubheadline")}
            </p>
          </div>

          <OfferCatalogGrid
            offers={offers}
            locale={typedLocale}
            ctaStrings={ctaStrings}
          />
        </Container>
      </section>

      <section id="expert-pack" className="border-t border-aff-line bg-aff-bg3/40 py-16 sm:py-24">
        <Container>
          <div className="mb-12 grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-12">
            <div className="lg:col-span-6">
              <Eyebrow>{t("expertPackDomains.eyebrow")}</Eyebrow>
              <h2 className="max-w-xl font-heading text-2xl font-semibold leading-[1.25] text-aff-text sm:text-[34px]">
                {t("expertPackDomains.headline")}
              </h2>
            </div>
            <div className="lg:col-span-6">
              <p className="max-w-[60ch] text-left text-[15.5px] leading-relaxed text-aff-muted sm:text-base">
                {t("expertPackDomains.body")}
              </p>
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {expertDomains.map((domain) => (
              <Card key={domain.title} padding="md" className="text-left">
                <h3 className="mb-2 font-heading text-base font-semibold text-aff-text">
                  {domain.title}
                </h3>
                <p className="text-sm leading-relaxed text-aff-muted">
                  {domain.description}
                </p>
              </Card>
            ))}
          </div>

          <div className="mt-10 flex justify-start">
            <ButtonLink
              href={expertPackChannel.href}
              external={expertPackChannel.external}
            >
              {expertCtaLabel}
            </ButtonLink>
          </div>
        </Container>
      </section>
    </>
  );
}

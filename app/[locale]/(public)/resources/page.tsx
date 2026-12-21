import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { Container } from "@/components/ui/Container";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { Card } from "@/components/ui/Card";
import { ButtonLink } from "@/components/ui/Button";
import {
  FEATURED_EBOOK,
  getEbookPurchaseUrl,
  PUBLIC_EDITORIAL_RESOURCES,
  PUBLIC_RESOURCE_CATEGORIES,
} from "@/lib/resources/public-library";
import {
  PublicResourcesLibrary,
  type LocalizedResourceView,
} from "@/components/resources/PublicResourcesLibrary";
import {
  resolveOfferBookingChannel,
  type OfferBookingLocale,
} from "@/lib/mentor/whatsapp";
import type { OfferCtaStrings, OfferDisplayItem } from "@/components/mentor/OfferCatalogGrid";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "metadata.resources" });
  return {
    title: t("title"),
    description: t("description"),
    alternates: {
      canonical: `/${locale}/resources`,
      languages: { fr: "/fr/resources", en: "/en/resources" },
    },
  };
}

export default async function ResourcesPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  const lang: OfferBookingLocale = locale === "en" ? "en" : "fr";

  const t = await getTranslations("resources");
  const tm = await getTranslations("mentor");

  const ebookPurchaseUrl = getEbookPurchaseUrl();
  const offers = tm.raw("offers") as OfferDisplayItem[];
  const ctaStrings = tm.raw("ctas") as OfferCtaStrings;

  const categoryMap = new Map(
    PUBLIC_RESOURCE_CATEGORIES.map((c) => [c.key, c.label[lang]]),
  );

  const categories = PUBLIC_RESOURCE_CATEGORIES.map((c) => ({
    key: c.key,
    label: c.label[lang],
  }));

  const localizedResources: LocalizedResourceView[] = PUBLIC_EDITORIAL_RESOURCES.map(
    (item) => ({
      id: item.id,
      category: item.category,
      categoryLabel: categoryMap.get(item.category) ?? item.category,
      access: item.access,
      readingMinutes: item.readingMinutes,
      formatLabel: item.formatLabel[lang],
      title: item.title[lang],
      summary: item.summary[lang],
      keyPoints: item.keyPoints[lang],
      practicalNote: item.practicalNote[lang],
      relatedOfferCode: item.relatedOfferCode,
    }),
  );

  const buildBridgeOffer = (
    code: "AFF_DIAGNOSTIC" | "BUSINESS_MODEL_SPRINT" | "AFF_EXPERT_PACK",
  ) => {
    const offer = offers.find((o) => o.code === code)!;
    const channel = resolveOfferBookingChannel(code, lang);
    const isCustom = code === "AFF_EXPERT_PACK";
    const ctaLabel =
      channel.mode === "whatsapp"
        ? isCustom
          ? ctaStrings.whatsappCustom
          : ctaStrings.whatsappFixed
        : isCustom
          ? ctaStrings.emailCustom
          : ctaStrings.emailFixed;

    return {
      code,
      name: offer.name,
      price: offer.price,
      positioning: offer.positioning,
      duration: offer.duration,
      href: channel.href,
      external: channel.external,
      ctaLabel,
    };
  };

  const diagBridge = buildBridgeOffer("AFF_DIAGNOSTIC");
  const sprintBridge = buildBridgeOffer("BUSINESS_MODEL_SPRINT");
  const expertBridge = buildBridgeOffer("AFF_EXPERT_PACK");

  const offerLinks = {
    AFF_DIAGNOSTIC: diagBridge,
    BUSINESS_MODEL_SPRINT: sprintBridge,
    AFF_EXPERT_PACK: expertBridge,
  };

  return (
    <>
      <section className="border-b border-aff-line py-16 sm:py-24">
        <Container>
          <div className="grid gap-8 lg:grid-cols-12 lg:items-end lg:gap-12">
            <div className="lg:col-span-6">
              <Eyebrow>{t("eyebrow")}</Eyebrow>
              <h1 className="max-w-xl font-heading text-[30px] font-semibold leading-[1.22] tracking-[-0.01em] text-aff-text sm:text-[44px]">
                {t("headline")}
              </h1>
            </div>
            <div className="lg:col-span-6">
              <p className="max-w-[60ch] text-left text-[15.5px] leading-relaxed text-aff-muted sm:text-lg sm:leading-[1.68]">
                {t("body")}
              </p>
            </div>
          </div>
        </Container>
      </section>

      {/* Featured Ebook Presentation */}
      <section className="bg-aff-bg3/35 py-14 sm:py-20">
        <Container>
          <div className="rounded-[var(--radius-aff-lg)] border border-aff-line bg-aff-bg2 p-7 shadow-[var(--shadow-aff-card)] sm:p-10 lg:p-12">
            <div className="grid gap-10 lg:grid-cols-12 lg:items-start lg:gap-12">
              <div className="text-left lg:col-span-5">
                <span className="inline-block rounded-[var(--radius-aff-pill)] bg-aff-bg3 px-3 py-1 text-[11px] font-semibold tracking-[0.08em] text-aff-accent uppercase">
                  {t("ebookBadge")}
                </span>
                <h2 className="mt-4 font-serif text-[28px] leading-[1.2] text-aff-text sm:text-[36px]">
                  {FEATURED_EBOOK.title[lang]}
                </h2>
                <p className="mt-2 text-sm font-semibold text-aff-text">
                  {t("ebookBy")} {FEATURED_EBOOK.author}
                </p>
                <p className="text-xs text-aff-muted">
                  {FEATURED_EBOOK.authorRole[lang]}
                </p>
                <p className="mt-4 max-w-[52ch] text-[15px] leading-relaxed text-aff-muted">
                  {FEATURED_EBOOK.subtitle[lang]}
                </p>

                <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                  {ebookPurchaseUrl ? (
                    <ButtonLink href={ebookPurchaseUrl} external>
                      {t("ebookBuyCta")}
                    </ButtonLink>
                  ) : (
                    <ButtonLink href="/about?offer=EBOOK_INQUIRY#contact">
                      {t("ebookNotifyCta")}
                    </ButtonLink>
                  )}
                  <a
                    href="#newsletter"
                    className="inline-flex items-center justify-center rounded-[var(--radius-aff-sm)] border border-aff-line px-5 py-3.5 text-[14px] font-semibold text-aff-text no-underline transition-colors hover:border-aff-accent hover:text-aff-accent"
                  >
                    {t("ebookNewsletterCta")}
                  </a>
                </div>
              </div>

              <div className="text-left lg:col-span-7">
                <h3 className="mb-4 font-heading text-base font-semibold text-aff-text">
                  {t("ebookChaptersTitle")}
                </h3>
                <ul className="grid gap-3 text-sm leading-relaxed text-aff-text">
                  {FEATURED_EBOOK.chapters[lang].map((chapter) => (
                    <li
                      key={chapter}
                      className="rounded-[var(--radius-aff-sm)] border border-aff-line bg-aff-bg px-4 py-3"
                    >
                      {chapter}
                    </li>
                  ))}
                </ul>
                <p className="mt-4 text-xs leading-relaxed text-aff-muted">
                  {FEATURED_EBOOK.previewNotice[lang]}
                </p>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* Interactive Library */}
      <section className="py-16 sm:py-24">
        <Container>
          <PublicResourcesLibrary
            categories={categories}
            resources={localizedResources}
            offerLinks={offerLinks}
            strings={{
              searchPlaceholder: t("searchPlaceholder"),
              filterAllCategories: t("filterAllCategories"),
              filterAccessAll: t("filterAccessAll"),
              filterAccessFree: t("filterAccessFree"),
              filterAccessPreview: t("filterAccessPreview"),
              badgeFree: t("badgeFree"),
              badgePreview: t("badgePreview"),
              readingTimeTemplate: t("readingTime"),
              readGuide: t("readGuide"),
              hideGuide: t("hideGuide"),
              keyPointsTitle: t("keyPointsTitle"),
              relatedOfferPrefix: t("relatedOfferPrefix"),
              resultsCountTemplate: t("resultsCount"),
              emptySearch: t("emptySearch"),
              resetFilters: t("resetFilters"),
            }}
          />
        </Container>
      </section>

      {/* Bridge to AFF Diagnostic, AFF Business Model Sprint, and AFF Expert Pack */}
      <section className="border-t border-aff-line bg-aff-bg3/35 py-16 sm:py-24">
        <Container>
          <div className="mb-10 max-w-2xl text-left sm:mb-12">
            <Eyebrow>{t("offersBridgeEyebrow")}</Eyebrow>
            <h2 className="font-heading text-2xl font-semibold leading-[1.25] text-aff-text sm:text-[32px]">
              {t("offersBridgeHeadline")}
            </h2>
            <p className="mt-3 max-w-[60ch] text-[15px] leading-relaxed text-aff-muted sm:text-base">
              {t("offersBridgeBody")}
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {[diagBridge, sprintBridge, expertBridge].map((offer) => (
              <Card
                key={offer.code}
                padding="lg"
                className="flex flex-col justify-between text-left"
              >
                <div>
                  <h3 className="font-heading text-lg font-semibold text-aff-text">
                    {offer.name}
                  </h3>
                  <div className="mt-2 font-serif text-2xl text-aff-text">
                    {offer.price}
                  </div>
                  <div className="mt-1 text-xs font-medium text-aff-muted">
                    {offer.duration}
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-aff-muted">
                    {offer.positioning}
                  </p>
                </div>
                <div className="mt-6">
                  <ButtonLink
                    href={offer.href}
                    external={offer.external}
                    variant="secondary"
                    block
                  >
                    {offer.ctaLabel}
                  </ButtonLink>
                </div>
              </Card>
            ))}
          </div>
        </Container>
      </section>
    </>
  );
}

import { getLocale, getTranslations } from "next-intl/server";
import { Container } from "@/components/ui/Container";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { ButtonLink } from "@/components/ui/Button";
import {
  OfferCatalogGrid,
  type OfferCtaStrings,
  type OfferDisplayItem,
} from "@/components/mentor/OfferCatalogGrid";
import type { OfferBookingLocale } from "@/lib/mentor/whatsapp";

export async function CoachingDoorsSection() {
  const locale = (await getLocale()) as OfferBookingLocale;
  const t = await getTranslations("home.coachingDoors");
  const tm = await getTranslations("mentor");
  const offers = tm.raw("offers") as OfferDisplayItem[];
  const ctaStrings = tm.raw("ctas") as OfferCtaStrings;

  return (
    <section className="px-6 py-16 sm:px-10 sm:py-24 lg:px-[120px]">
      <Container>
        <div className="mb-12 grid gap-6 lg:mb-16 lg:grid-cols-12 lg:items-end lg:gap-12">
          <div className="lg:col-span-7">
            <Eyebrow>{t("eyebrow")}</Eyebrow>
            <h2 className="max-w-2xl font-heading text-[27px] font-semibold leading-[1.24] tracking-[-0.01em] text-aff-text sm:text-[38px]">
              {t("headline")}
            </h2>
          </div>
          <div className="lg:col-span-5">
            <p className="max-w-[56ch] text-left text-[15.5px] leading-relaxed text-aff-muted sm:text-[17px] sm:leading-[1.65]">
              {t("body")}
            </p>
          </div>
        </div>

        <OfferCatalogGrid
          offers={offers}
          locale={locale === "en" ? "en" : "fr"}
          ctaStrings={ctaStrings}
          compact
        />

        <div className="mt-10 flex justify-center">
          <ButtonLink href="/mentor" variant="secondary">
            {t("cta")}
          </ButtonLink>
        </div>
      </Container>
    </section>
  );
}

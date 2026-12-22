import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { Container } from "@/components/ui/Container";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { ContactForm } from "@/components/forms/ContactForm";
import {
  getPrefillForOfferQuery,
  getPublicContactEmail,
  type OfferBookingLocale,
} from "@/lib/mentor/whatsapp";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "metadata.about" });
  return {
    title: t("title"),
    description: t("description"),
    alternates: {
      canonical: `/${locale}/about`,
      languages: { fr: "/fr/about", en: "/en/about" },
    },
  };
}

export default async function AboutPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ offer?: string }>;
}) {
  const { locale } = await params;
  const { offer } = await searchParams;
  setRequestLocale(locale as Locale);
  const typedLocale: OfferBookingLocale = locale === "en" ? "en" : "fr";

  const t = await getTranslations("about");
  const tc = await getTranslations("about.contact");
  const contactEmail = getPublicContactEmail();
  const prefill = getPrefillForOfferQuery(offer, typedLocale);

  return (
    <>
      <section className="border-b border-aff-line py-16 sm:py-24 lg:py-28">
        <Container>
          <div className="grid gap-10 lg:grid-cols-12 lg:items-start lg:gap-14">
            <div className="text-left lg:col-span-5">
              <Eyebrow>{t("eyebrow")}</Eyebrow>
              <h1 className="font-heading text-[28px] font-semibold leading-[1.24] tracking-[-0.01em] text-aff-text sm:text-[40px]">
                {t("headline")}
              </h1>
            </div>

            <div className="flex flex-col gap-5 text-left lg:col-span-7">
              <p className="max-w-[62ch] text-base leading-[1.72] text-aff-text sm:text-[17px]">
                {t("body1")}
              </p>
              <p className="max-w-[62ch] text-base leading-[1.72] text-aff-muted sm:text-[17px]">
                {t("body2")}
              </p>
              <p className="max-w-[62ch] text-base leading-[1.72] text-aff-muted sm:text-[17px]">
                {t("body3")}
              </p>
            </div>
          </div>
        </Container>
      </section>

      <section id="contact" className="scroll-mt-24 py-16 sm:py-24">
        <Container>
          <div className="grid gap-10 lg:grid-cols-12 lg:items-start lg:gap-14">
            <div className="text-left lg:col-span-5">
              <h2 className="mb-3 font-heading text-2xl font-semibold text-aff-text sm:text-[32px]">
                {tc("heading")}
              </h2>
              <p className="mb-4 max-w-[48ch] text-[15.5px] leading-relaxed text-aff-muted">
                {tc("body")}
              </p>
              <p className="text-sm text-aff-muted">
                {tc("emailLabel")}{" "}
                <a
                  href={`mailto:${contactEmail}`}
                  className="font-medium text-aff-accent underline underline-offset-2 hover:text-aff-accent-hover"
                >
                  {contactEmail}
                </a>
              </p>
            </div>

            <div className="lg:col-span-7">
              <ContactForm
                key={offer ?? "default"}
                contactEmail={contactEmail}
                initialSubject={prefill?.subject ?? ""}
                initialMessage={prefill?.message ?? ""}
              />
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}

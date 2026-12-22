import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { Container } from "@/components/ui/Container";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { ButtonLink } from "@/components/ui/Button";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "metadata.mission" });
  return {
    title: t("title"),
    description: t("description"),
    alternates: {
      canonical: `/${locale}/mission`,
      languages: { fr: "/fr/mission", en: "/en/mission" },
    },
  };
}

export default async function MissionPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  const t = await getTranslations("mission");
  const tc = await getTranslations("common");

  return (
    <section className="py-16 sm:py-24 lg:py-28">
      <Container>
        <div className="grid gap-10 lg:grid-cols-12 lg:items-start lg:gap-14">
          <div className="text-left lg:col-span-5">
            <Eyebrow>{t("eyebrow")}</Eyebrow>
            <h1 className="font-heading text-[30px] font-semibold leading-[1.2] tracking-[-0.01em] text-aff-text sm:text-[44px]">
              {t("headline1")}
              <br />
              {t("headline2")}{" "}
              <span className="text-aff-accent">{t("headlineAccent")}</span>
              {t("headlineEnd")}
            </h1>
          </div>

          <div className="flex flex-col gap-5 text-left lg:col-span-7">
            <p className="max-w-[62ch] text-base leading-[1.72] text-aff-text sm:text-[17px]">
              {t("body1")}
            </p>
            <p className="max-w-[62ch] text-base leading-[1.72] text-aff-muted sm:text-[17px]">
              {t("body2")}
            </p>
            <div className="mt-4 flex flex-col gap-3 sm:flex-row">
              <ButtonLink href="/score">{tc("scoreCta")}</ButtonLink>
              <ButtonLink href="/mentor" variant="secondary">
                {tc("mentorCta")}
              </ButtonLink>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}

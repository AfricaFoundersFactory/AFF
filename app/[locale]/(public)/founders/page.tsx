import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { Container } from "@/components/ui/Container";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { ButtonLink } from "@/components/ui/Button";
import { ReadinessStages } from "@/components/scoring/ReadinessStages";

type Stage = { label: string; items: string[] };

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "metadata.founders" });
  return {
    title: t("title"),
    description: t("description"),
    alternates: {
      canonical: `/${locale}/founders`,
      languages: { fr: "/fr/founders", en: "/en/founders" },
    },
  };
}

export default async function FoundersPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  const t = await getTranslations("founders");
  const tc = await getTranslations("common");
  const tRoot = await getTranslations();
  const stages = tRoot.raw("readinessStages") as Stage[];

  return (
    <>
      <section className="pb-10 pt-16 sm:pb-14 sm:pt-24">
        <Container>
          <div className="grid gap-8 lg:grid-cols-12 lg:items-end lg:gap-12">
            <div className="text-left lg:col-span-6">
              <Eyebrow>{t("eyebrow")}</Eyebrow>
              <h1 className="font-heading text-[30px] font-semibold leading-[1.2] text-aff-text sm:text-[44px]">
                {t("headline1")}
                <br />
                {t("headline2")}
              </h1>
            </div>
            <div className="text-left lg:col-span-6">
              <p className="max-w-[60ch] text-base leading-[1.7] text-aff-muted sm:text-lg">
                {t("body")}
              </p>
            </div>
          </div>
        </Container>
      </section>

      <Container className="py-5 sm:py-6">
        <div className="w-full">
          <ReadinessStages stages={stages} />
        </div>
      </Container>

      <Container className="pb-20 pt-8 sm:pb-28 sm:pt-10">
        <div className="flex flex-col gap-6 rounded-[var(--radius-aff-lg)] border border-aff-line bg-aff-bg2 p-7 text-left sm:flex-row sm:items-center sm:justify-between sm:p-9">
          <p className="max-w-[58ch] text-sm font-medium leading-relaxed text-aff-text sm:text-[15px]">
            {t("disclaimer")}
          </p>
          <div className="flex flex-col gap-3 sm:flex-row">
            <ButtonLink href="/score">{tc("scoreCta")}</ButtonLink>
            <ButtonLink href="/mentor" variant="secondary">
              {tc("mentorCta")}
            </ButtonLink>
          </div>
        </div>
      </Container>
    </>
  );
}

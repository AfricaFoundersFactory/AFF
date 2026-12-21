import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { Container } from "@/components/ui/Container";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "metadata.score" });
  return {
    title: t("title"),
    description: t("description"),
    alternates: {
      canonical: `/${locale}/score`,
      languages: { fr: "/fr/score", en: "/en/score" },
    },
  };
}

export default async function ScorePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  const t = await getTranslations("score");
  const items = t.raw("whatYouGet.items") as string[];

  return (
    <section className="py-16 sm:py-24 lg:py-28">
      <Container>
        <div className="grid gap-10 lg:grid-cols-12 lg:items-start lg:gap-14">
          <div className="text-left lg:col-span-6">
            <Eyebrow>{t("hero.eyebrow")}</Eyebrow>
            <h1 className="mb-5 max-w-xl font-heading text-[30px] font-semibold leading-[1.22] tracking-[-0.01em] text-aff-text sm:text-[44px]">
              {t("hero.headline")}
            </h1>
            <p className="mb-8 max-w-[56ch] text-[15.5px] leading-[1.7] text-aff-muted sm:text-lg">
              {t("hero.body")}
            </p>
            <ButtonLink href="/join">{t("hero.cta")}</ButtonLink>

            <p className="mt-8 max-w-[56ch] text-[13px] leading-relaxed text-aff-muted">
              {t("disclaimer")}
            </p>
          </div>

          <div className="flex flex-col gap-6 lg:col-span-6">
            <Card padding="lg" className="text-left">
              <h2 className="mb-5 font-heading text-lg font-semibold text-aff-text sm:text-xl">
                {t("whatYouGet.headline")}
              </h2>
              <ul className="flex flex-col gap-3.5">
                {items.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-3 text-[15px] leading-relaxed text-aff-text"
                  >
                    <span
                      aria-hidden="true"
                      className="mt-2 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-aff-violet"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </Card>

            <Card padding="lg" className="bg-aff-bg3/50 text-left">
              <h2 className="mb-2 font-heading text-lg font-semibold text-aff-text">
                {t("nextStepTitle")}
              </h2>
              <p className="mb-5 max-w-[54ch] text-sm leading-relaxed text-aff-muted">
                {t("nextStepBody")}
              </p>
              <ButtonLink href="/mentor#catalogue" variant="secondary">
                {t("nextStepCta")}
              </ButtonLink>
            </Card>
          </div>
        </div>
      </Container>
    </section>
  );
}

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
  const t = await getTranslations({ locale, namespace: "metadata.score" });
  return { title: t("title"), description: t("description") };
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
    <Container narrow className="py-16 sm:py-24 lg:py-28">
      <div className="text-center">
        <Eyebrow>{t("hero.eyebrow")}</Eyebrow>
        <h1 className="mx-auto mb-6 max-w-2xl font-heading text-[30px] font-semibold leading-[1.25] text-aff-text sm:text-[44px]">
          {t("hero.headline")}
        </h1>
        <p className="mx-auto mb-9 max-w-xl text-[15px] leading-relaxed text-aff-muted sm:text-lg sm:leading-[1.65]">
          {t("hero.body")}
        </p>
        <ButtonLink href="/join">{t("hero.cta")}</ButtonLink>
      </div>

      <div className="mt-16 rounded-[var(--radius-aff-lg)] border border-aff-line bg-aff-bg2 p-7 sm:p-10">
        <h2 className="mb-5 font-heading text-lg font-semibold text-aff-text">
          {t("whatYouGet.headline")}
        </h2>
        <ul className="flex flex-col gap-3">
          {items.map((item) => (
            <li key={item} className="flex items-start gap-3 text-[15px] text-aff-text">
              <span
                aria-hidden
                className="mt-2 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-aff-violet"
              />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>

      <p className="mt-8 text-center text-[13px] leading-relaxed text-aff-muted/80">
        {t("disclaimer")}
      </p>

      <div className="mt-8 text-center">
        <ButtonLink href="/join" variant="secondary">
          {t("cta")}
        </ButtonLink>
      </div>
    </Container>
  );
}

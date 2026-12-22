import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { Container } from "@/components/ui/Container";
import { ButtonLink } from "@/components/ui/Button";
import { CommunityChips } from "@/components/community/CommunityChips";
import { OFFICIAL_TELEGRAM_URL } from "@/components/layout/CommunityNewsletterBand";

type ChipItem = { label: string; future?: boolean };
type Pathway = { title: string; desc: string };

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "metadata.community" });
  return {
    title: t("title"),
    description: t("description"),
    alternates: {
      canonical: `/${locale}/community`,
      languages: { fr: "/fr/community", en: "/en/community" },
    },
  };
}

export default async function CommunityPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  const t = await getTranslations("community");
  const tnl = await getTranslations("newsletterBand");
  const tRoot = await getTranslations();
  const chips = tRoot.raw("communityChips") as ChipItem[];
  const pathways = t.raw("pathways") as Pathway[];

  return (
    <>
      <Container narrow className="pb-8 pt-16 text-left sm:pb-10 sm:pt-24">
        <h1 className="mb-4 font-heading text-[32px] font-semibold leading-[1.22] text-aff-text sm:text-[44px]">
          {t("headline1")}
          <br />
          {t("headline2")}
        </h1>
        <p className="max-w-[58ch] text-base leading-relaxed text-aff-muted">
          {t("line")}
        </p>
        <div className="mt-6">
          <ButtonLink href={OFFICIAL_TELEGRAM_URL} external variant="secondary">
            {tnl("telegramCta")} →
          </ButtonLink>
        </div>
      </Container>

      <Container narrow className="pb-12 sm:pb-16">
        <CommunityChips chips={chips} />
      </Container>

      <Container className="pb-20 sm:pb-28">
        <div className="mx-auto grid w-full max-w-[1200px] grid-cols-1 gap-px overflow-hidden rounded-2xl border border-aff-line bg-aff-line sm:grid-cols-2">
          {pathways.map((pathway) => (
            <div key={pathway.title} className="bg-aff-bg2 p-8 text-left sm:p-10">
              <h2 className="mb-3 font-heading text-xl font-semibold text-aff-text sm:text-2xl">
                {pathway.title}
              </h2>
              <p className="mb-5 max-w-[46ch] text-[14.5px] leading-relaxed text-aff-muted">
                {pathway.desc}
              </p>
              <Link
                href="/join"
                className="text-[13px] font-semibold text-aff-accent no-underline"
              >
                {t("startCta")} →
              </Link>
            </div>
          ))}
        </div>
      </Container>
    </>
  );
}

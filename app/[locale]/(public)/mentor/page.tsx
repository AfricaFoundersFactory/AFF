import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { Container } from "@/components/ui/Container";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { PricingCard } from "@/components/ui/PricingCard";
import { Card } from "@/components/ui/Card";
import { ButtonLink } from "@/components/ui/Button";
import { getMentorPack, isBookableCode } from "@/lib/mentor/catalog";
import { canAcceptRealPayments } from "@/lib/payments/gateway";
import type { EntitlementCode } from "@/types/domain";

type Door = { title: string; product: string; price: string; code: EntitlementCode | null };
type Pack = { name: string; price: string; body: string; note?: string; code: EntitlementCode };

function packHref(code: EntitlementCode): string {
  if (code === "AFF_SCORE_FREE") return "/score";
  if (!isBookableCode(code)) return "/join";
  return `/mentor/book/${code}`;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "metadata.mentor" });
  return { title: t("title"), description: t("description") };
}

export default async function MentorPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  const t = await getTranslations("mentor");
  const doors = t.raw("entryDoors.doors") as Door[];
  const catalog = t.raw("catalog") as Pack[];
  const paymentsAvailable = canAcceptRealPayments("cinetpay");
  const notYetAvailableBadge = t("catalogBadges.notYetAvailable");

  return (
    <>
      <Container narrow className="py-16 text-center sm:py-24 lg:py-28">
        <Eyebrow>{t("hero.eyebrow")}</Eyebrow>
        <h1 className="mx-auto mb-5 max-w-2xl font-heading text-[30px] font-semibold leading-[1.25] text-aff-text sm:text-[44px]">
          {t("hero.headline")}
        </h1>
        <p className="mx-auto max-w-xl text-[15px] leading-relaxed text-aff-muted sm:text-lg sm:leading-[1.65]">
          {t("hero.body")}
        </p>
      </Container>

      <section className="px-6 pb-16 sm:px-10 lg:px-[120px]">
        <Container>
          <h2 className="mb-7 text-center font-heading text-lg font-semibold text-aff-text">
            {t("entryDoors.headline")}
          </h2>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {doors.map((door) => (
              <Card key={door.title} padding="md" className="flex flex-col">
                <div className="mb-1.5 text-[13px] font-semibold text-aff-accent">
                  {door.title}
                </div>
                <div className="mb-2 font-heading text-base font-semibold text-aff-text">
                  {door.product}
                </div>
                <div className="mb-4 flex-1 font-serif text-lg text-aff-muted">{door.price}</div>
                <ButtonLink href={door.code ? packHref(door.code) : "#catalogue"} variant="secondary" block>
                  {t("cta")}
                </ButtonLink>
              </Card>
            ))}
          </div>
        </Container>
      </section>

      <section id="catalogue" className="bg-aff-bg3/40 px-6 py-16 sm:px-10 sm:py-24 lg:px-[120px]">
        <Container>
          <SectionHeading size="sm">{t("catalogHeadline")}</SectionHeading>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {catalog.map((pack) => {
              const bookable = isBookableCode(pack.code) && getMentorPack(pack.code)?.bookable;
              const showNotYetAvailable = bookable && !paymentsAvailable;
              return (
                <PricingCard
                  key={pack.name}
                  eyebrow={showNotYetAvailable ? notYetAvailableBadge : undefined}
                  title={pack.name}
                  price={pack.price}
                  description={pack.note}
                  features={[pack.body]}
                  ctaLabel={t("cta")}
                  ctaHref={packHref(pack.code)}
                />
              );
            })}
          </div>
        </Container>
      </section>
    </>
  );
}

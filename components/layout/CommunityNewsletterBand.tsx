import { getTranslations } from "next-intl/server";
import { Container } from "@/components/ui/Container";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { ButtonLink } from "@/components/ui/Button";
import { NewsletterForm } from "./NewsletterForm";

export const OFFICIAL_TELEGRAM_URL = "https://t.me/+DMEg4oBGgiczOTVk";

export async function CommunityNewsletterBand() {
  const t = await getTranslations("newsletterBand");

  return (
    <section
      id="newsletter"
      aria-label={t("newsletterTitle")}
      className="scroll-mt-24 border-t border-aff-line bg-aff-bg3/45 py-14 sm:py-20"
    >
      <Container>
        <div className="grid gap-6 lg:grid-cols-2 lg:gap-8">
          <div className="flex flex-col justify-between rounded-[var(--radius-aff-lg)] border border-aff-line bg-aff-bg2 p-7 text-left shadow-[var(--shadow-aff-card)] sm:p-9">
            <div>
              <Eyebrow>{t("newsletterEyebrow")}</Eyebrow>
              <h2 className="font-heading text-2xl font-semibold text-aff-text">
                {t("newsletterTitle")}
              </h2>
              <p className="mt-2.5 max-w-[54ch] text-[15px] leading-relaxed text-aff-muted">
                {t("newsletterBody")}
              </p>
            </div>
            <NewsletterForm />
          </div>

          <div className="flex flex-col justify-between rounded-[var(--radius-aff-lg)] border border-aff-line bg-aff-bg2 p-7 text-left shadow-[var(--shadow-aff-card)] sm:p-9">
            <div>
              <Eyebrow>{t("telegramEyebrow")}</Eyebrow>
              <h2 className="font-heading text-2xl font-semibold text-aff-text">
                {t("telegramTitle")}
              </h2>
              <p className="mt-2.5 max-w-[54ch] text-[15px] leading-relaxed text-aff-muted">
                {t("telegramBody")}
              </p>
            </div>

            <div className="mt-6 pt-1">
              <ButtonLink
                href={OFFICIAL_TELEGRAM_URL}
                external
                variant="secondary"
                className="w-full sm:w-auto"
              >
                {t("telegramCta")} →
              </ButtonLink>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}

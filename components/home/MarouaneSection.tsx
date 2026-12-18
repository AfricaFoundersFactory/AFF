import { getTranslations } from "next-intl/server";
import { Container } from "@/components/ui/Container";
import { Eyebrow } from "@/components/ui/Eyebrow";

/**
 * Short, factual credibility section (mission §17): AFF stays a brand, not a
 * personal-branding site — this is a single compact block, not a biography.
 */
export async function MarouaneSection() {
  const t = await getTranslations("home.marouane");

  return (
    <section className="px-6 py-16 sm:px-10 sm:py-24 lg:px-[120px]">
      <Container narrow>
        <Eyebrow>{t("eyebrow")}</Eyebrow>
        <div className="flex flex-col gap-1.5 sm:flex-row sm:items-baseline sm:gap-3">
          <span className="font-heading text-xl font-semibold text-aff-text">{t("name")}</span>
          <span className="text-sm text-aff-muted">{t("role")}</span>
        </div>
        <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-aff-muted">{t("bio")}</p>
      </Container>
    </section>
  );
}

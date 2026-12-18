import { getTranslations } from "next-intl/server";
import { Container } from "@/components/ui/Container";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ProgressMeter } from "@/components/ui/ProgressMeter";
import { Stat } from "@/components/ui/Stat";

type Dimension = { label: string; value: number };

export async function ScoreTeaserSection() {
  const t = await getTranslations("home.scoreTeaser");
  const dimensions = t.raw("sampleDimensions") as Dimension[];
  const overall = Math.round(
    dimensions.reduce((sum, d) => sum + d.value, 0) / dimensions.length,
  );

  return (
    <section className="bg-aff-bg3/40 px-6 py-16 sm:px-10 sm:py-24 lg:px-[120px]">
      <Container>
        <div className="grid gap-10 lg:grid-cols-2 lg:items-center lg:gap-16">
          <div>
            <Eyebrow>{t("eyebrow")}</Eyebrow>
            <h2 className="mb-5 max-w-lg font-heading text-[28px] font-semibold leading-[1.25] tracking-[-0.01em] text-aff-text sm:text-[36px]">
              {t("headline")}
            </h2>
            <p className="mb-6 max-w-lg text-[15px] leading-relaxed text-aff-muted sm:text-lg">
              {t("body")}
            </p>
            <p className="mb-8 max-w-lg text-[13px] leading-relaxed text-aff-muted/80">
              {t("disclaimer")}
            </p>
            <ButtonLink href="/score">{t("cta")}</ButtonLink>
          </div>

          <Card padding="lg">
            <div className="mb-6 flex items-center justify-between">
              <Stat value={overall} suffix="/100" size="sm" />
              <span className="rounded-[var(--radius-aff-pill)] bg-aff-cyan/10 px-3 py-1.5 text-[12.5px] font-semibold text-aff-cyan">
                {t("confidenceLabel")} 41%
              </span>
            </div>
            <div className="flex flex-col gap-4">
              {dimensions.map((d) => (
                <ProgressMeter key={d.label} value={d.value} label={d.label} />
              ))}
            </div>
          </Card>
        </div>
      </Container>
    </section>
  );
}

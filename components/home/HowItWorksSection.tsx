import { getTranslations } from "next-intl/server";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Eyebrow } from "@/components/ui/Eyebrow";

type Step = { title: string; body: string };

export async function HowItWorksSection() {
  const t = await getTranslations("home.howItWorks");
  const steps = t.raw("steps") as Step[];

  return (
    <section className="px-6 py-16 sm:px-10 sm:py-24 lg:px-[120px]">
      <Container>
        <SectionHeading
          eyebrow={<Eyebrow>{t("eyebrow")}</Eyebrow>}
          align="left"
          size="md"
        >
          {t("headline")}
        </SectionHeading>

        <div className="grid gap-8 sm:grid-cols-3 sm:gap-10">
          {steps.map((step, i) => (
            <div
              key={step.title}
              className="relative rounded-[var(--radius-aff-md)] border border-aff-line bg-aff-bg2 p-7 text-left shadow-[var(--shadow-aff-card)]"
            >
              <div className="mb-4 font-serif text-4xl text-aff-violet sm:text-5xl">
                {String(i + 1).padStart(2, "0")}
              </div>
              <h3 className="mb-2.5 font-heading text-xl font-semibold text-aff-text">
                {step.title}
              </h3>
              <p className="max-w-[40ch] text-[15px] leading-relaxed text-aff-muted">
                {step.body}
              </p>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}

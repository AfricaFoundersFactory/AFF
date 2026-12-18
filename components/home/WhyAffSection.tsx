import { getTranslations } from "next-intl/server";
import { Container } from "@/components/ui/Container";
import { Eyebrow } from "@/components/ui/Eyebrow";

export async function WhyAffSection() {
  const t = await getTranslations("home.whyAff");
  const points = t.raw("points") as string[];

  return (
    <section className="bg-aff-bg3/40 px-6 py-16 sm:px-10 sm:py-24 lg:px-[120px]">
      <Container>
        <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
          <div>
            <Eyebrow>{t("eyebrow")}</Eyebrow>
            <h2 className="max-w-lg font-serif text-[28px] italic leading-[1.3] text-aff-text sm:text-[36px]">
              {t("headline")}
            </h2>
            <p className="mt-5 max-w-lg text-[15px] leading-relaxed text-aff-muted sm:text-lg">
              {t("body")}
            </p>
          </div>

          <ul className="flex flex-col gap-4">
            {points.map((point) => (
              <li key={point} className="flex items-start gap-3 text-[15px] text-aff-text">
                <span
                  aria-hidden
                  className="mt-2 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-aff-violet"
                />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </section>
  );
}

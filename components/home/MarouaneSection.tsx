import { getTranslations } from "next-intl/server";
import { Container } from "@/components/ui/Container";
import { Eyebrow } from "@/components/ui/Eyebrow";

export async function MarouaneSection() {
  const t = await getTranslations("home.marouane");

  return (
    <section className="px-6 py-16 sm:px-10 sm:py-24 lg:px-[120px]">
      <Container>
        <div className="grid gap-8 rounded-[var(--radius-aff-lg)] border border-aff-line bg-aff-bg2 p-7 text-left shadow-[var(--shadow-aff-card)] sm:p-10 lg:grid-cols-12 lg:items-start lg:gap-12">
          <div className="lg:col-span-5">
            <Eyebrow>{t("eyebrow")}</Eyebrow>
            <h2 className="font-heading text-2xl font-semibold text-aff-text sm:text-[28px]">
              {t("name")}
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-aff-muted">
              {t("role")}
            </p>
          </div>
          <div className="lg:col-span-7">
            <p className="max-w-[62ch] text-[15.5px] leading-[1.72] text-aff-muted sm:text-base">
              {t("bio")}
            </p>
          </div>
        </div>
      </Container>
    </section>
  );
}

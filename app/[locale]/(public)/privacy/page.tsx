import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { Container } from "@/components/ui/Container";

type Section = { title: string; body: string; anchor?: string };

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "metadata.privacy" });
  return { title: t("title"), description: t("description") };
}

export default async function PrivacyPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  const t = await getTranslations("privacy");
  const sections = t.raw("sections") as Section[];

  return (
    <Container narrow className="py-16 sm:py-24 lg:py-20">
      <h1 className="mb-5 font-heading text-[28px] font-semibold text-aff-text sm:text-[36px]">
        {t("title")}
      </h1>
      <p className="max-w-2xl text-base leading-relaxed text-aff-muted">{t("intro")}</p>
      <p className="mt-4 max-w-2xl rounded-[var(--radius-aff-sm)] border border-dashed border-aff-line-strong bg-aff-bg3/40 p-4 text-sm leading-relaxed text-aff-muted">
        {t("placeholderNotice")}
      </p>

      <div className="mt-12 flex flex-col gap-9">
        {sections.map((s) => (
          <section key={s.title} id={s.anchor} className="scroll-mt-28">
            <h2 className="mb-2 font-heading text-base font-semibold text-aff-text">{s.title}</h2>
            <p className="text-[15px] leading-relaxed text-aff-muted">{s.body}</p>
          </section>
        ))}
      </div>
    </Container>
  );
}

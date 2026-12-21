import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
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
  return {
    title: t("title"),
    description: t("description"),
    alternates: {
      canonical: `/${locale}/privacy`,
      languages: { fr: "/fr/privacy", en: "/en/privacy" },
    },
  };
}

export default async function PrivacyPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  const t = await getTranslations("privacy");
  const tf = await getTranslations("footer");
  const sections = t.raw("sections") as Section[];

  return (
    <Container narrow className="py-16 text-left sm:py-24">
      <div className="mb-3 text-xs font-semibold tracking-[0.08em] text-aff-accent uppercase">
        {t("lastUpdated")}
      </div>
      <h1 className="mb-5 max-w-[26ch] font-heading text-[28px] font-semibold leading-[1.24] text-aff-text sm:text-[38px]">
        {t("title")}
      </h1>
      <p className="max-w-[68ch] text-base leading-[1.7] text-aff-muted">
        {t("intro")}
      </p>

      <div className="mt-5 max-w-[68ch] rounded-[var(--radius-aff-sm)] border border-dashed border-aff-line-strong bg-aff-bg3/45 p-4 text-sm leading-relaxed text-aff-muted">
        {t("placeholderNotice")}
      </div>

      <div className="mt-6 flex flex-wrap gap-4 text-xs font-semibold">
        <Link href="/terms" className="text-aff-accent underline underline-offset-2">
          {tf("terms")}
        </Link>
        <Link href="/cookies" className="text-aff-accent underline underline-offset-2">
          {tf("cookies")}
        </Link>
      </div>

      <div className="mt-12 flex max-w-[68ch] flex-col gap-9 border-t border-aff-line pt-10">
        {sections.map((s) => (
          <section key={s.title} id={s.anchor} className="scroll-mt-28">
            <h2 className="mb-2.5 font-heading text-lg font-semibold text-aff-text">
              {s.title}
            </h2>
            <p className="text-[15px] leading-[1.72] text-aff-muted">{s.body}</p>
          </section>
        ))}
      </div>
    </Container>
  );
}

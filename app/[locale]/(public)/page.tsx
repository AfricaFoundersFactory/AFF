import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { HeroSection } from "@/components/home/HeroSection";
import { SprintBand } from "@/components/home/SprintBand";
import { HowItWorksSection } from "@/components/home/HowItWorksSection";
import { ScoreTeaserSection } from "@/components/home/ScoreTeaserSection";
import { CoachingDoorsSection } from "@/components/home/CoachingDoorsSection";
import { WhyAffSection } from "@/components/home/WhyAffSection";
import { MarouaneSection } from "@/components/home/MarouaneSection";
import { FinalCtaDarkSection } from "@/components/home/FinalCtaDarkSection";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "metadata.home" });
  return {
    title: { absolute: t("title") },
    description: t("description"),
    alternates: {
      canonical: `/${locale}`,
      languages: { fr: "/fr", en: "/en" },
    },
  };
}

/**
 * R03 home: short and editorial (mission §16), replacing the previous
 * 17-section long-scroll SaaS-style page. Business logic for the sections
 * removed here (problem/factory/scoreCycle/progress/pitchLab teasers, etc.)
 * is untouched and still used on their own dedicated public pages
 * (/founders, /pitch-live, /resources, ...) — only the home composition
 * changes.
 */
export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);

  return (
    <>
      <HeroSection />
      <SprintBand />
      <HowItWorksSection />
      <ScoreTeaserSection />
      <CoachingDoorsSection />
      <WhyAffSection />
      <MarouaneSection />
      <FinalCtaDarkSection />
    </>
  );
}

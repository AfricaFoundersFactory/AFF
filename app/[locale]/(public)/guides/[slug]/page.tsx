import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { ArticlePage, Drawing } from "@/components/site/Article";
import { JsonLd } from "@/components/site/JsonLd";
import type { Locale } from "@/i18n/routing";
import { GUIDES, guidePath } from "@/lib/site/guides";
import { pageMetadata, STARTUP_IMAGE } from "@/lib/site/metadata";
import { articleGraph } from "@/lib/site/structured-data";

type Params = { params: Promise<{ locale: string; slug: string }> };

const find = (slug: string) => GUIDES.find((guide) => guide.slug === slug);

export const generateStaticParams = () => GUIDES.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const guide = find((await params).slug);
  if (!guide) return {};
  return pageMetadata({ ...guide, title: guide.seoTitle, path: guidePath(guide), ...(guide.week ? {} : { image: STARTUP_IMAGE }) });
}

export default async function GuidePage({ params }: Params) {
  const { locale, slug } = await params;
  setRequestLocale(locale as Locale);
  const guide = find(slug);
  if (!guide) notFound();
  const steps = [
    { name: "Guides", path: "/fr/guides" },
    { name: guide.label, path: guidePath(guide) },
  ];

  return (
    <>
      <JsonLd data={articleGraph(guide, guidePath(guide), steps)} />
      <ArticlePage
        article={guide}
        steps={steps}
        drawing={<Drawing scene={guide.scene} />}
        startup={!guide.week}
        next={
          guide.week
            ? `Ce guide correspond à la semaine ${guide.week}. Dans le Sprint, tu fais ce travail sur ton propre projet, Marouane Jebbar relit ta preuve et neuf autres fondateurs avancent avec toi.`
            : "Marouane Jebbar lit ton dossier comme un investisseur : une note et une raison sur dix thèmes, ton deck relu slide par slide, puis une heure sur Google Meet pour décider quoi corriger d'abord."
        }
      />
    </>
  );
}

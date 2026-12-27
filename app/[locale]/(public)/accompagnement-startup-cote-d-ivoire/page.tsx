import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { ArticlePage } from "@/components/site/Article";
import { JsonLd } from "@/components/site/JsonLd";
import type { Locale } from "@/i18n/routing";
import { pageMetadata } from "@/lib/site/metadata";
import { PROGRAMMES } from "@/lib/site/programmes";
import { articleGraph } from "@/lib/site/structured-data";

const PATH = `/fr/${PROGRAMMES.slug}`;
const STEPS = [{ name: "Choisir son accompagnement", path: PATH }];

export const metadata: Metadata = pageMetadata({ ...PROGRAMMES, title: PROGRAMMES.seoTitle, path: PATH });

export default async function ProgrammesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);

  return (
    <>
      <JsonLd data={articleGraph(PROGRAMMES, PATH, STEPS)} />
      <ArticlePage
        article={PROGRAMMES}
        steps={STEPS}
        next="Dix projets, quatre semaines, huit séances en direct sur Google Meet. Tu finis avec des clients écoutés, un prix annoncé et un pitch prêt."
      />
    </>
  );
}

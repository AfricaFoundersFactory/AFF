import type { MetadataRoute } from "next";
import { GUIDES, guidePath } from "@/lib/site/guides";
import { FOUNDER, PHOTOS } from "@/lib/site/marouane";
import { PROGRAMMES } from "@/lib/site/programmes";
import { HOME_UPDATED, LEGAL_UPDATED, SITE_URL } from "@/lib/site/structured-data";
import { SPRINT_PAGE_PATH } from "@/lib/sprint/config";

/**
 * Public pages only. The site is in French; the English legal pages exist for
 * dashboard users. `lastModified` is the day the text really changed: search
 * engines stop trusting it when every deployment moves it.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL?.trim() || SITE_URL).replace(/\/+$/, "");
  const image = (file: string) => `${baseUrl}/sprint/img/${file}`;
  const pages: { path: string; updated: string; images?: string[] }[] = [
    { path: SPRINT_PAGE_PATH, updated: HOME_UPDATED, images: [image("marouane.webp")] },
    { path: `/fr/${FOUNDER.slug}`, updated: FOUNDER.updated, images: PHOTOS.map(({ file }) => image(file)) },
    { path: `/fr/${PROGRAMMES.slug}`, updated: PROGRAMMES.updated },
    { path: "/fr/guides", updated: GUIDES.map((guide) => guide.updated).sort().at(-1)! },
    ...GUIDES.map((guide) => ({ path: guidePath(guide), updated: guide.updated })),
    { path: "/fr/terms", updated: LEGAL_UPDATED },
    { path: "/fr/privacy", updated: LEGAL_UPDATED },
    { path: "/fr/cookies", updated: LEGAL_UPDATED },
  ];

  return pages.map(({ path, updated, images }) => ({
    url: `${baseUrl}${path}`,
    lastModified: updated,
    ...(images ? { images } : {}),
  }));
}

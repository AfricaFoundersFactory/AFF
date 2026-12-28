import type { MetadataRoute } from "next";
import { GUIDES, guidePath } from "@/lib/site/guides";
import { LEGAL_PAGES, LEGAL_UPDATED, legalPath } from "@/lib/site/legal";
import { FOUNDER, PHOTOS } from "@/lib/site/marouane";
import { STARTUPS, STARTUPS_PATH } from "@/lib/site/startups";
import { PROGRAMMES } from "@/lib/site/programmes";
import { HOME_UPDATED, SITE_URL } from "@/lib/site/structured-data";
import { SPRINT_PAGE_PATH } from "@/lib/sprint/config";

/**
 * Public pages only, all in French. `lastModified` is the day the text really
 * changed: search engines stop trusting it when every deployment moves it.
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
    { path: STARTUPS_PATH, updated: STARTUPS.updated },
    ...LEGAL_PAGES.map((page) => ({ path: legalPath(page), updated: LEGAL_UPDATED })),
  ];

  return pages.map(({ path, updated, images }) => ({
    url: `${baseUrl}${path}`,
    lastModified: updated,
    ...(images ? { images } : {}),
  }));
}

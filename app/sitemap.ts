import type { MetadataRoute } from "next";
import { SPRINT_PAGE_PATH } from "@/lib/sprint/config";

/** Public pages only. The site is in French; the English legal pages exist for dashboard users. */
const paths = [SPRINT_PAGE_PATH, "/fr/terms", "/fr/privacy", "/fr/cookies"];

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = (
    process.env.NEXT_PUBLIC_SITE_URL?.trim() || "https://africafoundersfactory.com"
  ).replace(/\/+$/, "");

  return paths.map((path) => ({ url: `${baseUrl}${path}`, lastModified: new Date() }));
}

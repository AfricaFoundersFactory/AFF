import type { MetadataRoute } from "next";
import { routing } from "@/i18n/routing";
import { SPRINT_PAGE_PATH } from "@/lib/sprint/config";

const routes = [
  "",
  "/score",
  "/mentor",
  "/resources",
  "/mission",
  "/about",
  "/founders",
  "/pitch-live",
  "/community",
  "/join",
  "/apply-to-pitch",
  "/sign-in",
  "/privacy",
  "/terms",
  "/cookies",
];

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = (
    process.env.NEXT_PUBLIC_SITE_URL?.trim() || "https://africafoundersfactory.com"
  ).replace(/\/+$/, "");

  return [
    // French only: /en/sprint redirects to it.
    { url: `${baseUrl}${SPRINT_PAGE_PATH}`, lastModified: new Date() },
    ...routing.locales.flatMap((locale) =>
      routes.map((route) => ({
        url: `${baseUrl}/${locale}${route}`,
        lastModified: new Date(),
      })),
    ),
  ];
}

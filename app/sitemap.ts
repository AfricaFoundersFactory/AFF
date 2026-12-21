import type { MetadataRoute } from "next";
import { routing } from "@/i18n/routing";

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

  return routing.locales.flatMap((locale) =>
    routes.map((route) => ({
      url: `${baseUrl}/${locale}${route}`,
      lastModified: new Date(),
    })),
  );
}

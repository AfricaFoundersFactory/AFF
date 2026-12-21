import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = (
    process.env.NEXT_PUBLIC_SITE_URL?.trim() || "https://africafoundersfactory.com"
  ).replace(/\/+$/, "");

  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/api/",
        "/fr/dashboard",
        "/en/dashboard",
        "/fr/admin",
        "/en/admin",
      ],
    },
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}

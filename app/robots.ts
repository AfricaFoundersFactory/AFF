import type { MetadataRoute } from "next";

/**
 * One rule for everyone, on purpose. Google, Bing and the search robots of AI
 * assistants (OAI-SearchBot, PerplexityBot, Claude-SearchBot...) all follow it,
 * so the public pages can be quoted in their answers. A separate group for one
 * of them would make it ignore the private addresses listed below.
 */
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

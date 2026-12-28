import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./i18n/request.ts");

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // The home page is the hand-built Sprint page in public/sprint, French only. See AFF_SPRINT.md.
  async rewrites() {
    return [{ source: "/fr", destination: "/sprint/index.html" }];
  },
  // Not permanent: some of these addresses may come back (a page for the other services is planned).
  async redirects() {
    const home = (source: string, destination = "/fr") => ({ source, destination, permanent: false });
    return [
      // Links to the bare domain count for the home page.
      { source: "/", destination: "/fr", permanent: true },
      home("/en"),
      home("/sprint"),
      home("/sprint/index.html"),
      home("/:locale(fr|en)/sprint"),
      home("/:locale(fr|en)/mentor/:path*", "/fr#prix"),
      // Long pages exist in French only.
      home(
        "/en/:page(guides|marouane-jebbar|accompagnement-startup-cote-d-ivoire|startups|privacy|terms|cookies)/:path*",
        "/fr/:page/:path*",
      ),
      home(
        "/:locale(fr|en)/:page(about|apply-to-pitch|community|founders|join|mission|newsletter|pitch-live|resources|score)/:path*",
      ),
    ];
  },
  async headers() {
    return [
      {
        // Files of the home page. Styles and scripts carry a version mark (pnpm site:home).
        source: "/sprint/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=604800, stale-while-revalidate=86400" }],
      },
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "DENY" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
        ],
      },
    ];
  },
};

export default withNextIntl(nextConfig);

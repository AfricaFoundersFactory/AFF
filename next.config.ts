import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./i18n/request.ts");

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Sprint AFF: hand-built page in public/sprint, French only. See AFF_SPRINT.md.
  async rewrites() {
    return [{ source: "/fr/sprint", destination: "/sprint/index.html" }];
  },
  async redirects() {
    return [
      { source: "/en/sprint", destination: "/fr/sprint", permanent: false },
      { source: "/sprint", destination: "/fr/sprint", permanent: false },
      { source: "/sprint/index.html", destination: "/fr/sprint", permanent: false },
    ];
  },
  async headers() {
    return [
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

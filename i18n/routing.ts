import { defineRouting } from "next-intl/routing";

export const locales = ["fr", "en"] as const;
export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = "fr";

export const routing = defineRouting({
  locales,
  defaultLocale,
  localePrefix: "always",
  // The public pages exist in French only. Without this, every page would tell
  // search engines that an English version exists, and /en only redirects.
  alternateLinks: false,
});

import { setRequestLocale } from "next-intl/server";
import { SiteShell } from "@/components/site/SiteShell";
import type { Locale } from "@/i18n/routing";

export default async function PublicLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  setRequestLocale((await params).locale as Locale);
  return <SiteShell>{children}</SiteShell>;
}

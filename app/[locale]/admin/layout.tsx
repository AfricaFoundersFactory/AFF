import { notFound } from "next/navigation";
import { redirect } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { NextIntlClientProvider } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { getSession } from "@/lib/auth/session";
import { isSuperAdmin } from "@/lib/auth/rbac";
import { isDatabaseConfigured } from "@/db/client";

/**
 * First of two independent server-side checks guarding every /admin page
 * (mission §20: "Double protection serveur"). The second check is
 * `assertSuperAdmin()` (lib/auth/rbac.ts), meant to be called again inside
 * each admin page/action that touches sensitive data — this layout alone
 * is not sufficient defense-in-depth by mission's own requirement.
 *
 * /admin never appears in Founder navigation (DashboardShell has no link
 * to it) and, with no database configured, doesn't exist at all: there is
 * no super_admin without a real database, so the whole section 404s
 * instead of silently depending on the demo session.
 */
export default async function AdminLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);

  if (!isDatabaseConfigured()) {
    notFound();
  }

  const session = await getSession();
  if (!session) {
    redirect({ href: "/sign-in", locale: locale as Locale });
    return null;
  }
  if (!isSuperAdmin(session.user.roles)) {
    notFound();
  }

  return (
    <NextIntlClientProvider>
      <div className="min-h-screen bg-aff-bg text-aff-text">{children}</div>
    </NextIntlClientProvider>
  );
}

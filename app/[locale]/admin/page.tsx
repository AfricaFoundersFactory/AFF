import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { getSession } from "@/lib/auth/session";
import { assertSuperAdmin } from "@/lib/auth/rbac";

/**
 * Scaffold only (mission §20): the console must open on "À traiter
 * aujourd'hui" before any KPI/funnel/activity-feed content. Real data
 * sources (pending sessions to prep, reports to send, blocked users,
 * payments to verify, inactive candidates, accesses to activate) are
 * Phase 5 work once the booking/payment tables have real rows — this
 * establishes the page's shape and its access guard.
 *
 * This is the layout's own guard's second, independent check (mission
 * §20: "Double protection serveur") — re-fetches the session and asserts
 * super_admin again here rather than trusting that the layout ran, so a
 * future parallel/intercepted route added under /admin can't silently
 * skip the layout and reach this page unguarded.
 */
export default async function AdminHomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  const session = await getSession();
  try {
    assertSuperAdmin(session);
  } catch {
    notFound();
  }
  const t = await getTranslations("admin");

  return (
    <div className="mx-auto max-w-5xl px-6 py-12 sm:px-10">
      <h1 className="mb-8 font-heading text-2xl font-semibold text-aff-text">{t("title")}</h1>

      <section className="mb-10">
        <h2 className="mb-3 text-xs font-semibold tracking-[0.08em] text-aff-muted">
          {t("todayHeadline")}
        </h2>
        <div className="rounded-[var(--radius-aff-lg)] border border-dashed border-aff-line-strong p-6 text-sm text-aff-muted">
          {t("todayEmpty")}
        </div>
      </section>

      <section>
        <h2 className="mb-3 text-xs font-semibold tracking-[0.08em] text-aff-muted">
          {t("kpiHeadline")}
        </h2>
        <div className="rounded-[var(--radius-aff-lg)] border border-dashed border-aff-line-strong p-6 text-sm text-aff-muted">
          {t("kpiEmpty")}
        </div>
      </section>
    </div>
  );
}

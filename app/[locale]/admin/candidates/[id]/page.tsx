import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { getSession } from "@/lib/auth/session";
import { assertSuperAdmin } from "@/lib/auth/rbac";
import { getCandidateDetail } from "@/lib/services/admin";
import { Card } from "@/components/ui/Card";
import { StatusPill } from "@/components/ui/StatusPill";
import { Link } from "@/i18n/navigation";
import { MENTOR_PACK_NAMES } from "@/lib/mentor/catalog";
import type { EntitlementCode } from "@/types/domain";

/**
 * Candidate detail (mission §5: fiche détaillée candidat). Second
 * independent super_admin guard, same pattern as /admin's own page.
 *
 * Honest limitation: AFF Score history and Lab progress are not shown
 * here because those engines have no Postgres table in this phase (see
 * AFF_R03_IMPLEMENTATION_REPORT.md) — showing a fabricated number would
 * be worse than clearly saying it isn't connected yet.
 */
export default async function CandidateDetailPage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale, id } = await params;
  setRequestLocale(locale as Locale);
  const session = await getSession();
  try {
    assertSuperAdmin(session);
  } catch {
    notFound();
  }

  const candidate = await getCandidateDetail(id);
  if (!candidate) notFound();

  return (
    <div className="mx-auto max-w-3xl px-6 py-12 sm:px-10">
      <Link href="/admin" className="text-sm text-aff-accent no-underline hover:underline">
        ← Retour à la console
      </Link>

      <h1 className="mb-1 mt-6 font-heading text-2xl font-semibold text-aff-text">{candidate.name}</h1>
      <p className="mb-8 text-sm text-aff-muted">
        {candidate.email} — inscrit le {new Date(candidate.createdAt).toLocaleDateString("fr-FR")}
      </p>

      <section className="mb-8">
        <h2 className="mb-3 text-xs font-semibold tracking-[0.08em] text-aff-muted">RÔLES</h2>
        <div className="flex flex-wrap gap-2">
          {candidate.roles.map((r) => (
            <StatusPill key={r} tone="neutral">
              {r}
            </StatusPill>
          ))}
        </div>
      </section>

      <section className="mb-8">
        <h2 className="mb-3 text-xs font-semibold tracking-[0.08em] text-aff-muted">AFF SCORE &amp; PROGRESSION LAB</h2>
        <Card className="text-sm text-aff-muted">
          Non disponible — le moteur AFF Score / Digital Twin / Lab n&apos;est pas encore connecté à PostgreSQL dans
          cette phase. Il reste sur un magasin de démonstration en mémoire, séparé de ce compte réel.
        </Card>
      </section>

      <section className="mb-8">
        <h2 className="mb-3 text-xs font-semibold tracking-[0.08em] text-aff-muted">DROITS (ENTITLEMENTS)</h2>
        {candidate.entitlements.length === 0 ? (
          <Card className="text-sm text-aff-muted">Aucun droit accordé.</Card>
        ) : (
          <div className="space-y-2">
            {candidate.entitlements.map((e, i) => (
              <Card key={i} padding="sm" className="flex items-center justify-between text-sm">
                <span className="text-aff-text">{MENTOR_PACK_NAMES[e.code as EntitlementCode] ?? e.code}</span>
                <span className="text-xs text-aff-muted">
                  {new Date(e.grantedAt).toLocaleDateString("fr-FR")} · {e.source}
                </span>
              </Card>
            ))}
          </div>
        )}
      </section>

      <section className="mb-8">
        <h2 className="mb-3 text-xs font-semibold tracking-[0.08em] text-aff-muted">RÉSERVATIONS</h2>
        {candidate.bookings.length === 0 ? (
          <Card className="text-sm text-aff-muted">Aucune réservation.</Card>
        ) : (
          <div className="space-y-2">
            {candidate.bookings.map((b) => (
              <Card key={b.id} padding="sm" className="flex items-center justify-between text-sm">
                <span className="text-aff-text">{MENTOR_PACK_NAMES[b.code as EntitlementCode] ?? b.code}</span>
                <StatusPill tone="neutral">{b.status}</StatusPill>
              </Card>
            ))}
          </div>
        )}
      </section>

      <section className="mb-8">
        <h2 className="mb-3 text-xs font-semibold tracking-[0.08em] text-aff-muted">PAIEMENTS</h2>
        {candidate.payments.length === 0 ? (
          <Card className="text-sm text-aff-muted">Aucun paiement.</Card>
        ) : (
          <div className="space-y-2">
            {candidate.payments.map((p) => (
              <Card key={p.id} padding="sm" className="flex items-center justify-between text-sm">
                <span className="text-aff-text">
                  {p.amount.toLocaleString("fr-FR")} {p.currency} via {p.provider}
                </span>
                <StatusPill tone="neutral">{p.status}</StatusPill>
              </Card>
            ))}
          </div>
        )}
      </section>

      <section>
        <h2 className="mb-3 text-xs font-semibold tracking-[0.08em] text-aff-muted">ACTIONS AUDITÉES</h2>
        {candidate.auditEntries.length === 0 ? (
          <Card className="text-sm text-aff-muted">Aucune action auditée sur ce compte.</Card>
        ) : (
          <Card className="space-y-2">
            {candidate.auditEntries.map((a, i) => (
              <div key={i} className="flex items-center justify-between text-sm">
                <span className="text-aff-text">{a.action}</span>
                <span className="text-xs text-aff-muted">{new Date(a.createdAt).toLocaleString("fr-FR")}</span>
              </div>
            ))}
          </Card>
        )}
      </section>
    </div>
  );
}

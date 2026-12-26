import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { getSession } from "@/lib/auth/session";
import { assertSuperAdmin } from "@/lib/auth/rbac";
import { Card } from "@/components/ui/Card";
import { StatusPill } from "@/components/ui/StatusPill";
import {
  getTodayQueue,
  getAdminKpis,
  getFunnel,
  getActivityFeed,
  listCandidates,
  type TodayQueueItem,
} from "@/lib/services/admin";
import { Link } from "@/i18n/navigation";
import { SPRINT_COHORT } from "@/lib/sprint/config";
import { getSprintOverview } from "@/lib/sprint/service";

/**
 * Real console content (mission §20/§5): opens on "À traiter aujourd'hui",
 * then KPIs/funnel/activity/candidates. This is the layout's own guard's
 * second, independent check (mission §20: "Double protection serveur") —
 * re-fetches the session and asserts super_admin again here rather than
 * trusting that the layout ran.
 *
 * Honest limitation (see AFF_R03_IMPLEMENTATION_REPORT.md): AFF Score,
 * Digital Twin, Roadmap and Lab progress have no Postgres table in this
 * phase — the KPIs/funnel/candidate data below cover only what the schema
 * actually has (users, roles, startups, entitlements, payments, bookings,
 * audit log).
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

  const [sprint, queue, kpis, funnel, activity, candidates] = await Promise.all([
    // Null when the Sprint table is missing (migration 0002 not applied yet): the rest of the console must still open.
    getSprintOverview().catch(() => null),
    getTodayQueue(),
    getAdminKpis(),
    getFunnel(),
    getActivityFeed(10),
    listCandidates(10),
  ]);

  return (
    <div className="mx-auto max-w-5xl px-6 py-12 sm:px-10">
      <h1 className="mb-8 font-heading text-2xl font-semibold text-aff-text">Console Super Admin</h1>

      <SprintSection sprint={sprint} />
      <TodaySection queue={queue} />
      <KpiSection
        // Sprint deposits are confirmed by hand and live outside the payment table.
        kpis={{ ...kpis, totalRevenueXof: kpis.totalRevenueXof + (sprint?.revenueXof ?? 0) }}
      />
      <FunnelSection funnel={funnel} />
      <ActivitySection activity={activity} />
      <CandidatesSection candidates={candidates} />
    </div>
  );
}

function SprintSection({ sprint }: { sprint: Awaited<ReturnType<typeof getSprintOverview>> | null }) {
  const { awaiting, paid } = sprint ?? { awaiting: 0, paid: 0 };
  return (
    <section className="mb-10">
      <Link href="/admin/sprint" className="block no-underline">
        <Card padding="sm" className="flex flex-wrap items-center justify-between gap-4 transition hover:border-aff-accent/40">
          <div>
            <p className="font-semibold text-aff-text">Sprint AFF, {SPRINT_COHORT.name}</p>
            <p className="text-sm text-aff-muted">
              {sprint
                ? `${paid} ${paid > 1 ? "places payées" : "place payée"} sur ${SPRINT_COHORT.places}`
                : "Les inscriptions ne sont pas lisibles. Ouvre cette page pour voir quoi faire."}
            </p>
          </div>
          {sprint && (
            <StatusPill tone={awaiting ? "highlight" : "neutral"}>
              {awaiting ? `${awaiting} ${awaiting > 1 ? "paiements" : "paiement"} à vérifier` : "Aucun paiement à vérifier"}
            </StatusPill>
          )}
        </Card>
      </Link>
    </section>
  );
}

function TodaySection({ queue }: { queue: TodayQueueItem[] }) {
  const kindLabel: Record<TodayQueueItem["kind"], string> = {
    session_to_prep: "Séance à préparer",
    report_to_send: "Compte-rendu à envoyer",
    payment_to_verify: "Paiement à vérifier",
    inactive_candidate: "Candidat inactif",
  };
  const kindTone: Record<TodayQueueItem["kind"], "accent" | "highlight" | "info" | "neutral"> = {
    session_to_prep: "accent",
    report_to_send: "highlight",
    payment_to_verify: "highlight",
    inactive_candidate: "neutral",
  };

  return (
    <section className="mb-10">
      <h2 className="mb-3 text-xs font-semibold tracking-[0.08em] text-aff-muted">À TRAITER AUJOURD&apos;HUI</h2>
      {queue.length === 0 ? (
        <Card className="text-sm text-aff-muted">Rien à traiter pour le moment.</Card>
      ) : (
        <div className="space-y-2">
          {queue.map((item) => (
            <Card key={`${item.kind}-${item.id}`} padding="sm" className="flex items-center justify-between gap-4">
              <div className="min-w-0 flex-1">
                <StatusPill tone={kindTone[item.kind]}>{kindLabel[item.kind]}</StatusPill>
                <p className="mt-2 truncate text-sm text-aff-text">{item.detail}</p>
                <p className="truncate text-xs text-aff-muted">{item.userEmail}</p>
              </div>
              {item.dueAt && (
                <p className="shrink-0 text-xs text-aff-muted">{new Date(item.dueAt).toLocaleString("fr-FR")}</p>
              )}
            </Card>
          ))}
        </div>
      )}
    </section>
  );
}

function KpiSection({ kpis }: { kpis: Awaited<ReturnType<typeof getAdminKpis>> }) {
  return (
    <section className="mb-10">
      <h2 className="mb-3 text-xs font-semibold tracking-[0.08em] text-aff-muted">INDICATEURS</h2>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Card padding="sm">
          <p className="text-xs text-aff-muted">Inscrits</p>
          <p className="font-heading text-2xl text-aff-text">{kpis.totalUsers}</p>
        </Card>
        <Card padding="sm">
          <p className="text-xs text-aff-muted">Startups</p>
          <p className="font-heading text-2xl text-aff-text">{kpis.totalStartups}</p>
        </Card>
        <Card padding="sm">
          <p className="text-xs text-aff-muted">Droits accordés</p>
          <p className="font-heading text-2xl text-aff-text">{kpis.totalEntitlementsGranted}</p>
        </Card>
        <Card padding="sm">
          <p className="text-xs text-aff-muted">Revenu confirmé</p>
          <p className="font-heading text-2xl text-aff-text">{kpis.totalRevenueXof.toLocaleString("fr-FR")} FCFA</p>
        </Card>
      </div>
      {Object.keys(kpis.bookingsByStatus).length > 0 && (
        <div className="mt-3 flex flex-wrap gap-2">
          {Object.entries(kpis.bookingsByStatus).map(([status, count]) => (
            <StatusPill key={status} tone="neutral">
              {status}: {count}
            </StatusPill>
          ))}
        </div>
      )}
    </section>
  );
}

function FunnelSection({ funnel }: { funnel: Awaited<ReturnType<typeof getFunnel>> }) {
  return (
    <section className="mb-10">
      <h2 className="mb-3 text-xs font-semibold tracking-[0.08em] text-aff-muted">FUNNEL (SIMPLIFIÉ)</h2>
      <Card className="space-y-2">
        {funnel.map((stage) => (
          <div key={stage.label} className="flex items-center justify-between text-sm">
            <span className="text-aff-text">{stage.label}</span>
            <span className="font-semibold text-aff-text">{stage.count}</span>
          </div>
        ))}
        <p className="pt-2 text-xs text-aff-muted">
          Funnel simplifié à 5 étapes pour cette phase — le funnel détaillé à 11 étapes du blueprint R02 nécessite des
          événements produit (pages vues, étapes démarrées) non encore journalisés en base.
        </p>
      </Card>
    </section>
  );
}

function ActivitySection({ activity }: { activity: Awaited<ReturnType<typeof getActivityFeed>> }) {
  return (
    <section className="mb-10">
      <h2 className="mb-3 text-xs font-semibold tracking-[0.08em] text-aff-muted">ACTIVITÉ RÉCENTE</h2>
      {activity.length === 0 ? (
        <Card className="text-sm text-aff-muted">Aucune action auditée pour le moment.</Card>
      ) : (
        <Card className="space-y-2">
          {activity.map((item, i) => (
            <div key={i} className="flex items-center justify-between gap-3 text-sm">
              <span className="min-w-0 flex-1 truncate text-aff-text">
                {item.label} {item.actorEmail ? `— ${item.actorEmail}` : ""}
              </span>
              <span className="shrink-0 text-xs text-aff-muted">
                {new Date(item.createdAt).toLocaleString("fr-FR")}
              </span>
            </div>
          ))}
        </Card>
      )}
    </section>
  );
}

function CandidatesSection({ candidates }: { candidates: Awaited<ReturnType<typeof listCandidates>> }) {
  return (
    <section>
      <h2 className="mb-3 text-xs font-semibold tracking-[0.08em] text-aff-muted">CANDIDATS (10 PLUS RÉCENTS)</h2>
      {candidates.length === 0 ? (
        <Card className="text-sm text-aff-muted">Aucun candidat pour le moment.</Card>
      ) : (
        <div className="space-y-2">
          {candidates.map((c) => (
            <Link key={c.id} href={`/admin/candidates/${c.id}`}>
              <Card padding="sm" className="flex items-center justify-between gap-4 transition hover:border-aff-accent/40">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-aff-text">{c.name}</p>
                  <p className="truncate text-xs text-aff-muted">{c.email}</p>
                </div>
                <div className="flex shrink-0 items-center gap-3 text-xs text-aff-muted">
                  <span>{c.entitlementCount} droit(s)</span>
                  <span>{c.bookingCount} réservation(s)</span>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}

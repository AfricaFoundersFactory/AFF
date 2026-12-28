import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { SprintRowActions } from "@/components/admin/SprintRowActions";
import { Card } from "@/components/ui/Card";
import { StatusPill } from "@/components/ui/StatusPill";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { assertSuperAdmin } from "@/lib/auth/rbac";
import { getSession } from "@/lib/auth/session";
import { isEmailConfigured } from "@/lib/email/gateway";
import { getAdminNotificationEmail } from "@/lib/email/send";
import { getConfiguredWhatsAppNumber } from "@/lib/mentor/whatsapp";
import { SPRINT_COHORT, SPRINT_PAYMENT_METHODS, formatDeadline, formatXof } from "@/lib/sprint/config";
import { listPublicSubmissions, type PublicSubmissionRecord } from "@/lib/services/public-submissions";
import { listRegistrations } from "@/lib/sprint/service";
import type { SprintRegistration } from "@/lib/sprint/store";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Sprint AFF, inscriptions", robots: { index: false, follow: false } };

const STATUS: Record<SprintRegistration["status"], { label: string; tone: "accent" | "highlight" | "info" | "neutral" }> = {
  awaiting_payment: { label: "Paiement attendu", tone: "highlight" },
  paid: { label: "Payé, place confirmée", tone: "accent" },
  email_verified: { label: "E-mail validé, sans demande de paiement", tone: "info" },
  email_pending: { label: "E-mail non validé", tone: "neutral" },
  canceled: { label: "Annulé", tone: "neutral" },
};

/** Second, independent super_admin check: the admin layout alone is not enough (see admin/layout.tsx). */
export default async function AdminSprintPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  /** `fait`: the registration the owner just confirmed or canceled (see lib/actions/sprint-admin.ts). */
  searchParams: Promise<{ fait?: string | string[] }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  try {
    assertSuperAdmin(await getSession());
  } catch {
    notFound();
  }

  const rows = await listRegistrations().catch(() => null);
  if (!rows) return <Unreadable />;
  const requests = await listPublicSubmissions("startup").catch(() => []);
  const { fait } = await searchParams;
  const done = rows.find((r) => r.id === fait);
  const now = new Date();
  const of = (status: SprintRegistration["status"]) => rows.filter((r) => r.status === status);
  const paid = of("paid");
  const awaiting = of("awaiting_payment");
  const others = [...of("email_verified"), ...of("email_pending"), ...of("canceled")];
  const missing = [
    !isEmailConfigured() && "Resend (RESEND_API_KEY, RESEND_FROM_EMAIL) : les visiteurs ne reçoivent pas leur code.",
    !getAdminNotificationEmail() && "AFF_ADMIN_NOTIFICATION_EMAIL : tu ne reçois pas les demandes de paiement par e-mail.",
    !getConfiguredWhatsAppNumber() && "AFF_WHATSAPP_NUMBER : le bouton WhatsApp n'apparaît pas.",
  ].filter((m): m is string => Boolean(m));

  return (
    <div className="mx-auto max-w-5xl px-6 py-12 sm:px-10">
      <p className="mb-2 text-sm">
        <Link href="/admin" className="text-aff-accent underline underline-offset-4">
          Console Super Admin
        </Link>
      </p>
      <h1 className="font-heading text-2xl font-semibold text-aff-text">Sprint AFF, {SPRINT_COHORT.name}</h1>
      <p className="mb-8 mt-2 text-aff-muted">
        {paid.length} {paid.length > 1 ? "places payées" : "place payée"} sur {SPRINT_COHORT.places}. Le groupe démarre à
        partir de {SPRINT_COHORT.minimum}. Départ {SPRINT_COHORT.firstSession}.
      </p>

      {done && (
        <Card padding="sm" className="mb-8 border-aff-accent">
          <p role="status" className="font-semibold text-aff-text">
            {done.status === "canceled"
              ? `Inscription de ${done.firstName} ${done.lastName} annulée.`
              : `Place confirmée pour ${done.firstName} ${done.lastName}. ${
                  done.confirmationEmailSent
                    ? "L'e-mail est parti."
                    : "L'e-mail n'est pas parti : préviens cette personne sur WhatsApp."
                }`}
          </p>
        </Card>
      )}

      {missing.length > 0 && (
        <Card padding="sm" className="mb-8 border-aff-orange">
          <p className="mb-2 font-semibold text-aff-text">Réglages manquants dans Coolify</p>
          <ul className="list-disc space-y-1 pl-5 text-sm text-aff-text">
            {missing.map((m) => (
              <li key={m}>{m}</li>
            ))}
          </ul>
        </Card>
      )}

      <Section title="Paiements à vérifier" empty="Aucun paiement attendu." rows={awaiting} now={now} />
      <Section title="Places confirmées" empty="Aucune place confirmée pour le moment." rows={paid} now={now} />
      <Section title="Inscriptions non terminées" empty="Aucune inscription en cours." rows={others} now={now} />
      <Requests rows={requests} />
    </div>
  );
}

/** Requests sent from /fr/startups. The owner answers by e-mail. */
function Requests({ rows }: { rows: PublicSubmissionRecord[] }) {
  return (
    <section className="mb-10">
      <h2 className="mb-3 font-heading text-lg font-semibold text-aff-text">Demandes startups ({rows.length})</h2>
      {rows.length === 0 ? (
        <Card className="text-sm text-aff-muted">Aucune demande pour le moment.</Card>
      ) : (
        <div className="space-y-3">
          {rows.map((row) => (
            <Card key={row.id} padding="sm">
              <dl className="grid gap-x-6 gap-y-1 text-sm text-aff-text sm:grid-cols-[8rem_1fr]">
                {Object.entries(row.payload).map(([label, value]) =>
                  value ? (
                    <div key={label} className="contents">
                      <dt className="text-aff-muted">{label}</dt>
                      <dd className="break-words font-medium">{String(value)}</dd>
                    </div>
                  ) : null,
                )}
              </dl>
              <p className="mt-3 text-sm text-aff-muted">
                Reçue le {new Date(row.createdAt).toLocaleString("fr-FR", { dateStyle: "long", timeStyle: "short", timeZone: "UTC" })} GMT.
                {row.emailDelivered ? "" : " La notification par e-mail n'est pas partie."}
              </p>
              {row.email ? (
                <a className="mt-2 inline-block text-sm text-aff-accent underline underline-offset-4" href={`mailto:${row.email}`}>
                  Répondre par e-mail
                </a>
              ) : null}
            </Card>
          ))}
        </div>
      )}
    </section>
  );
}

function Unreadable() {
  return (
    <div className="mx-auto max-w-5xl px-6 py-12 sm:px-10">
      <h1 className="mb-4 font-heading text-2xl font-semibold text-aff-text">Sprint AFF, {SPRINT_COHORT.name}</h1>
      <Card padding="sm" className="border-aff-orange">
        <p className="text-aff-text">
          La table des inscriptions n&apos;est pas lisible. Si le site vient d&apos;être mis à jour, lance{" "}
          <strong>pnpm run db:migrate</strong> dans Coolify, puis recharge cette page.
        </p>
      </Card>
    </div>
  );
}

function Section({ title, empty, rows, now }: { title: string; empty: string; rows: SprintRegistration[]; now: Date }) {
  return (
    <section className="mb-10">
      <h2 className="mb-3 font-heading text-lg font-semibold text-aff-text">
        {title} ({rows.length})
      </h2>
      {rows.length === 0 ? (
        <Card className="text-sm text-aff-muted">{empty}</Card>
      ) : (
        <div className="space-y-3">
          {rows.map((row) => (
            <Row key={row.id} row={row} now={now} />
          ))}
        </div>
      )}
    </section>
  );
}

function Row({ row, now }: { row: SprintRegistration; now: Date }) {
  const status = STATUS[row.status];
  const method = row.paymentMethod ? SPRINT_PAYMENT_METHODS[row.paymentMethod] : null;
  const amount = formatXof(row.amountXof);
  const expired = row.status === "awaiting_payment" && row.voucherExpiresAt && row.voucherExpiresAt <= now;
  const failed = [
    row.status === "awaiting_payment" && !row.quoteEmailSent && "le devis n'est pas parti par e-mail",
    row.status === "paid" && !row.confirmationEmailSent && "la confirmation n'est pas partie par e-mail",
  ].filter(Boolean);

  return (
    <Card padding="sm">
      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
        <div className="min-w-0">
          <p className="font-semibold text-aff-text">
            {row.firstName} {row.lastName}
          </p>
          <p className="text-sm text-aff-muted">
            <a className="underline underline-offset-4" href={`https://wa.me/${row.phone.slice(1)}`} target="_blank" rel="noopener noreferrer">
              {row.phone}
            </a>
            {", "}
            <a className="break-all underline underline-offset-4" href={`mailto:${row.email}`}>
              {row.email}
            </a>
          </p>
          {row.projectName && <p className="text-sm text-aff-muted">Projet : {row.projectName}</p>}
        </div>
        <div className="text-left sm:text-right">
          {row.voucherCode && <p className="font-heading text-lg font-semibold text-aff-text">{row.voucherCode}</p>}
          {method && (
            <p className="text-sm text-aff-text">
              {amount} par {method}
            </p>
          )}
        </div>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-aff-muted">
        <StatusPill tone={status.tone}>{status.label}</StatusPill>
        {row.status === "awaiting_payment" && row.voucherExpiresAt && (
          <span>
            {expired ? "Code expiré depuis" : "Code valable jusqu'au"} {formatDeadline(row.voucherExpiresAt)}
          </span>
        )}
        {row.status === "paid" && row.paidAt && <span>Confirmé le {formatDeadline(row.paidAt)}</span>}
        {failed.length > 0 && <span className="font-semibold text-aff-orange-text">Attention : {failed.join(", ")}.</span>}
      </div>
      {row.status !== "paid" && row.status !== "canceled" && (
        <SprintRowActions
          id={row.id}
          canConfirm={row.status === "awaiting_payment"}
          summary={`Tu as bien reçu ${amount} de ${row.firstName} ${row.lastName}${method ? ` par ${method}` : ""} ? Sa place sera confirmée et un e-mail partira tout de suite.`}
        />
      )}
    </Card>
  );
}

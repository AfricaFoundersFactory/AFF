import { getDb } from "@/db/client";
import { user, userRole, startup, entitlement, payment, booking, auditLog } from "@/db/schema";
import { and, desc, eq, isNull, lt, sql } from "drizzle-orm";

/**
 * Real Super Admin console queries (mission §20). Unlike every other
 * service in lib/services/*, this module has no demo-store fallback: the
 * whole /admin section already 404s with no DATABASE_URL set (see
 * app/[locale]/admin/layout.tsx), so every caller here is guaranteed a
 * real Postgres connection.
 *
 * Important, honestly-scoped limitation: AFF Score / Readiness, Digital
 * Twin, Roadmap and Lab progress are NOT in this Postgres schema — those
 * engines still run entirely on in-memory demo data (see
 * AFF_R03_IMPLEMENTATION_REPORT.md's Limitations). This module can only
 * ever report what actually has a table: users, roles, startups,
 * entitlements, payments, bookings, and the audit log.
 */

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;
const ONE_HOUR_MS = 60 * 60 * 1000;

export type TodayQueueItem = {
  kind: "session_to_prep" | "report_to_send" | "payment_to_verify" | "inactive_candidate";
  id: string;
  userEmail: string;
  detail: string;
  dueAt: string | null;
};

export async function getTodayQueue(): Promise<TodayQueueItem[]> {
  const db = getDb();
  const now = new Date();
  const in7Days = new Date(now.getTime() + SEVEN_DAYS_MS);
  const hourAgo = new Date(now.getTime() - ONE_HOUR_MS);
  const sevenDaysAgo = new Date(now.getTime() - SEVEN_DAYS_MS);

  const sessionsToPrep = await db
    .select({ id: booking.id, email: user.email, slotStartsAt: booking.slotStartsAt, code: booking.entitlementCode })
    .from(booking)
    .innerJoin(user, eq(booking.userId, user.id))
    .where(and(eq(booking.status, "confirmed"), lt(booking.slotStartsAt, in7Days)))
    .orderBy(booking.slotStartsAt)
    .limit(20);

  const reportsToSend = await db
    .select({ id: booking.id, email: user.email, code: booking.entitlementCode })
    .from(booking)
    .innerJoin(user, eq(booking.userId, user.id))
    .where(and(eq(booking.status, "completed"), isNull(booking.reportUrl)))
    .limit(20);

  const paymentsToVerify = await db
    .select({ id: payment.id, email: user.email, amount: payment.amount, provider: payment.provider })
    .from(payment)
    .innerJoin(user, eq(payment.userId, user.id))
    .where(and(eq(payment.status, "pending"), lt(payment.createdAt, hourAgo)))
    .limit(20);

  const inactiveCandidates = await db
    .select({ id: user.id, email: user.email, createdAt: user.createdAt })
    .from(user)
    .where(lt(user.createdAt, sevenDaysAgo))
    .limit(10);

  const items: TodayQueueItem[] = [];
  for (const s of sessionsToPrep) {
    items.push({
      kind: "session_to_prep",
      id: s.id,
      userEmail: s.email,
      detail: `${s.code} — séance à préparer`,
      dueAt: s.slotStartsAt ? s.slotStartsAt.toISOString() : null,
    });
  }
  for (const r of reportsToSend) {
    items.push({ kind: "report_to_send", id: r.id, userEmail: r.email, detail: `${r.code} — compte-rendu à envoyer`, dueAt: null });
  }
  for (const p of paymentsToVerify) {
    items.push({
      kind: "payment_to_verify",
      id: p.id,
      userEmail: p.email,
      detail: `${p.amount} XOF via ${p.provider} — en attente depuis plus d'1h`,
      dueAt: null,
    });
  }
  for (const c of inactiveCandidates) {
    items.push({
      kind: "inactive_candidate",
      id: c.id,
      userEmail: c.email,
      detail: "Inscrit depuis plus de 7 jours, à relancer avec bienveillance",
      dueAt: null,
    });
  }
  return items;
}

export type AdminKpis = {
  totalUsers: number;
  totalStartups: number;
  bookingsByStatus: Record<string, number>;
  totalEntitlementsGranted: number;
  totalRevenueXof: number;
};

export async function getAdminKpis(): Promise<AdminKpis> {
  const db = getDb();

  const [{ count: totalUsers }] = await db.select({ count: sql<number>`count(*)::int` }).from(user);
  const [{ count: totalStartups }] = await db.select({ count: sql<number>`count(*)::int` }).from(startup);
  const [{ count: totalEntitlementsGranted }] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(entitlement);

  const bookingRows = await db
    .select({ status: booking.status, count: sql<number>`count(*)::int` })
    .from(booking)
    .groupBy(booking.status);
  const bookingsByStatus: Record<string, number> = {};
  for (const row of bookingRows) bookingsByStatus[row.status] = row.count;

  const [{ total }] = await db
    .select({ total: sql<number>`coalesce(sum(${payment.amount}), 0)::int` })
    .from(payment)
    .where(eq(payment.status, "succeeded"));

  return {
    totalUsers,
    totalStartups,
    bookingsByStatus,
    totalEntitlementsGranted,
    totalRevenueXof: total,
  };
}

export type FunnelStage = { label: string; count: number };

/**
 * Simplified 5-stage funnel (signup -> entitlement -> booking -> payment ->
 * completed session). The R02 blueprint describes an 11-step funnel; this
 * phase's schema only supports a coarser one — documented as a limitation,
 * not silently passed off as the full funnel.
 */
export async function getFunnel(): Promise<FunnelStage[]> {
  const db = getDb();
  const [{ count: signedUp }] = await db.select({ count: sql<number>`count(*)::int` }).from(user);
  const [{ count: withEntitlement }] = await db
    .select({ count: sql<number>`count(distinct ${entitlement.userId})::int` })
    .from(entitlement);
  const [{ count: withBooking }] = await db
    .select({ count: sql<number>`count(distinct ${booking.userId})::int` })
    .from(booking);
  const [{ count: withSucceededPayment }] = await db
    .select({ count: sql<number>`count(distinct ${payment.userId})::int` })
    .from(payment)
    .where(eq(payment.status, "succeeded"));
  const [{ count: withCompletedSession }] = await db
    .select({ count: sql<number>`count(distinct ${booking.userId})::int` })
    .from(booking)
    .where(eq(booking.status, "completed"));

  return [
    { label: "Inscrits", count: signedUp },
    { label: "Avec un droit (entitlement)", count: withEntitlement },
    { label: "Ayant démarré une réservation", count: withBooking },
    { label: "Paiement réussi", count: withSucceededPayment },
    { label: "Séance terminée", count: withCompletedSession },
  ];
}

export type ActivityItem = { label: string; createdAt: string; actorEmail: string | null };

export async function getActivityFeed(limit = 20): Promise<ActivityItem[]> {
  const db = getDb();
  const rows = await db
    .select({
      action: auditLog.action,
      createdAt: auditLog.createdAt,
      actorUserId: auditLog.actorUserId,
    })
    .from(auditLog)
    .orderBy(desc(auditLog.createdAt))
    .limit(limit);

  const actorIds = [...new Set(rows.map((r) => r.actorUserId).filter((id): id is string => Boolean(id)))];
  const actorEmails = new Map<string, string>();
  if (actorIds.length > 0) {
    const actorRows = await db.select({ id: user.id, email: user.email }).from(user);
    for (const a of actorRows) actorEmails.set(a.id, a.email);
  }

  return rows.map((r) => ({
    label: r.action,
    createdAt: r.createdAt.toISOString(),
    actorEmail: r.actorUserId ? (actorEmails.get(r.actorUserId) ?? null) : null,
  }));
}

export type CandidateSummary = {
  id: string;
  email: string;
  name: string;
  roles: string[];
  entitlementCount: number;
  bookingCount: number;
  createdAt: string;
};

export async function listCandidates(limit = 50): Promise<CandidateSummary[]> {
  const db = getDb();
  const users = await db
    .select({ id: user.id, email: user.email, name: user.name, createdAt: user.createdAt })
    .from(user)
    .orderBy(desc(user.createdAt))
    .limit(limit);

  const roleRows = await db.select({ userId: userRole.userId, role: userRole.role }).from(userRole);
  const entitlementRows = await db.select({ userId: entitlement.userId }).from(entitlement);
  const bookingRows = await db.select({ userId: booking.userId }).from(booking);

  const rolesByUser = new Map<string, string[]>();
  for (const r of roleRows) rolesByUser.set(r.userId, [...(rolesByUser.get(r.userId) ?? []), r.role]);
  const countBy = (rows: { userId: string }[]) => {
    const m = new Map<string, number>();
    for (const r of rows) m.set(r.userId, (m.get(r.userId) ?? 0) + 1);
    return m;
  };
  const entitlementCounts = countBy(entitlementRows);
  const bookingCounts = countBy(bookingRows);

  return users.map((u) => ({
    id: u.id,
    email: u.email,
    name: u.name,
    roles: rolesByUser.get(u.id) ?? ["founder"],
    entitlementCount: entitlementCounts.get(u.id) ?? 0,
    bookingCount: bookingCounts.get(u.id) ?? 0,
    createdAt: u.createdAt.toISOString(),
  }));
}

export type CandidateDetail = {
  id: string;
  email: string;
  name: string;
  roles: string[];
  createdAt: string;
  entitlements: { code: string; grantedAt: string; source: string }[];
  bookings: { id: string; code: string; status: string; slotStartsAt: string | null; reportUrl: string | null }[];
  payments: { id: string; amount: number; currency: string; status: string; provider: string; createdAt: string }[];
  auditEntries: { action: string; createdAt: string }[];
};

export async function getCandidateDetail(userId: string): Promise<CandidateDetail | null> {
  const db = getDb();
  const [u] = await db.select().from(user).where(eq(user.id, userId)).limit(1);
  if (!u) return null;

  const roleRows = await db.select({ role: userRole.role }).from(userRole).where(eq(userRole.userId, userId));
  const entitlementRows = await db
    .select({ code: entitlement.code, grantedAt: entitlement.grantedAt, source: entitlement.source })
    .from(entitlement)
    .where(eq(entitlement.userId, userId));
  const bookingRows = await db
    .select({
      id: booking.id,
      code: booking.entitlementCode,
      status: booking.status,
      slotStartsAt: booking.slotStartsAt,
      reportUrl: booking.reportUrl,
    })
    .from(booking)
    .where(eq(booking.userId, userId))
    .orderBy(desc(booking.createdAt));
  const paymentRows = await db
    .select({
      id: payment.id,
      amount: payment.amount,
      currency: payment.currency,
      status: payment.status,
      provider: payment.provider,
      createdAt: payment.createdAt,
    })
    .from(payment)
    .where(eq(payment.userId, userId))
    .orderBy(desc(payment.createdAt));
  const auditRows = await db
    .select({ action: auditLog.action, createdAt: auditLog.createdAt })
    .from(auditLog)
    .where(eq(auditLog.targetUserId, userId))
    .orderBy(desc(auditLog.createdAt));

  return {
    id: u.id,
    email: u.email,
    name: u.name,
    roles: roleRows.map((r) => r.role) ?? ["founder"],
    createdAt: u.createdAt.toISOString(),
    entitlements: entitlementRows.map((e) => ({ code: e.code, grantedAt: e.grantedAt.toISOString(), source: e.source })),
    bookings: bookingRows.map((b) => ({
      id: b.id,
      code: b.code,
      status: b.status,
      slotStartsAt: b.slotStartsAt ? b.slotStartsAt.toISOString() : null,
      reportUrl: b.reportUrl,
    })),
    payments: paymentRows.map((p) => ({
      id: p.id,
      amount: Number(p.amount),
      currency: p.currency,
      status: p.status,
      provider: p.provider,
      createdAt: p.createdAt.toISOString(),
    })),
    auditEntries: auditRows.map((a) => ({ action: a.action, createdAt: a.createdAt.toISOString() })),
  };
}

import { randomUUID } from "node:crypto";
import { desc, eq, sql } from "drizzle-orm";
import { getDb, isDatabaseConfigured } from "@/db/client";
import { publicSubmission, type PublicSubmissionKind } from "@/db/schema";
import { sendAdminNotificationEmail } from "@/lib/email/send";

export type PublicSubmissionRecord = {
  id: string;
  kind: PublicSubmissionKind;
  email: string | null;
  payload: Record<string, unknown>;
  emailDelivered: boolean;
  createdAt: string;
};

const memorySubmissions: PublicSubmissionRecord[] = [];
let tableEnsured = false;

async function ensurePublicSubmissionTable(): Promise<void> {
  if (tableEnsured || !isDatabaseConfigured()) return;
  const db = getDb();
  await db.execute(
    sql.raw(`
      CREATE TABLE IF NOT EXISTS "public_submission" (
        "id" text PRIMARY KEY NOT NULL,
        "kind" text NOT NULL,
        "email" text,
        "payload" jsonb NOT NULL,
        "email_delivered" boolean DEFAULT false NOT NULL,
        "created_at" timestamp DEFAULT now() NOT NULL
      )
    `),
  );
  tableEnsured = true;
}

function safeFieldValue(value: unknown): string {
  if (value === null || value === undefined) return "-";
  const cleaned = String(value).trim().slice(0, 4000);
  return cleaned || "-";
}

function renderFields(data: Record<string, unknown>): string {
  return Object.entries(data)
    .map(([key, value]) => `${key}: ${safeFieldValue(value)}`)
    .join("\n");
}

export async function recordPublicSubmission(args: {
  kind: PublicSubmissionKind;
  email: string | null;
  payload: Record<string, unknown>;
  notificationTitle: string;
  /** Answering the notification then writes to the visitor. */
  replyTo?: string;
}): Promise<{ ok: true; id: string; emailDelivered: boolean }> {
  const id = randomUUID();
  const normalizedEmail = args.email?.trim().toLowerCase() || null;

  let emailDelivered = false;
  try {
    const emailResult = await sendAdminNotificationEmail({
      title: args.notificationTitle,
      detail: renderFields(args.payload),
      replyTo: args.replyTo,
    });
    emailDelivered = emailResult.ok;
  } catch (err) {
    console.error("[public-submissions] admin notification failed", err);
  }

  if (!isDatabaseConfigured()) {
    memorySubmissions.push({
      id,
      kind: args.kind,
      email: normalizedEmail,
      payload: args.payload,
      emailDelivered,
      createdAt: new Date().toISOString(),
    });
    return { ok: true, id, emailDelivered };
  }

  await ensurePublicSubmissionTable();
  const db = getDb();
  await db.insert(publicSubmission).values({
    id,
    kind: args.kind,
    email: normalizedEmail,
    payload: args.payload,
    emailDelivered,
  });

  return { ok: true, id, emailDelivered };
}

/** Latest requests of one kind, newest first, for the admin. */
export async function listPublicSubmissions(kind: PublicSubmissionKind, limit = 50): Promise<PublicSubmissionRecord[]> {
  if (!isDatabaseConfigured()) return memorySubmissions.filter((row) => row.kind === kind).reverse().slice(0, limit);
  await ensurePublicSubmissionTable();
  const rows = await getDb()
    .select()
    .from(publicSubmission)
    .where(eq(publicSubmission.kind, kind))
    .orderBy(desc(publicSubmission.createdAt))
    .limit(limit);
  return rows.map((row) => ({
    ...row,
    payload: (row.payload ?? {}) as Record<string, unknown>,
    createdAt: row.createdAt.toISOString(),
  }));
}

export function __listMemorySubmissionsForTests(): PublicSubmissionRecord[] {
  return [...memorySubmissions];
}

export function __resetMemorySubmissionsForTests(): void {
  memorySubmissions.length = 0;
}

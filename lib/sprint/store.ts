import { and, count, desc, eq, inArray, ne, sql } from "drizzle-orm";
import { getDb, isDatabaseConfigured } from "@/db/client";
import { sprintRegistration } from "@/db/schema";

export type SprintRegistration = typeof sprintRegistration.$inferSelect;
export type SprintPatch = Partial<Omit<SprintRegistration, "id" | "createdAt">>;

export interface SprintStore {
  insert(row: SprintRegistration): Promise<void>;
  byId(id: string): Promise<SprintRegistration | null>;
  byTokenHash(hash: string): Promise<SprintRegistration | null>;
  /** Another registration of the same verified address in this cohort, whatever its progress. */
  otherVerified(row: Pick<SprintRegistration, "id" | "cohort" | "email">): Promise<SprintRegistration | null>;
  update(id: string, patch: SprintPatch): Promise<SprintRegistration | null>;
  /** One attempt is counted before the code is compared, so parallel guesses cannot exceed the limit. */
  countCodeAttempt(id: string, max: number): Promise<boolean>;
  remove(id: string): Promise<void>;
  countPaid(cohort: string): Promise<number>;
  /** Money confirmed, every cohort together. */
  sumPaid(): Promise<number>;
  list(cohort: string): Promise<SprintRegistration[]>;
  markPaid(id: string, args: { places: number; by: string; at: Date }): Promise<SprintRegistration | "full" | "not_awaiting">;
}

const VERIFIED = ["email_verified", "awaiting_payment", "paid"] as const;

/** Postgres signals a duplicate voucher or token with code 23505, sometimes wrapped by Drizzle. */
export function isUniqueViolation(error: unknown): boolean {
  let current: unknown = error;
  for (let depth = 0; current && depth < 4; depth += 1) {
    if ((current as { code?: string }).code === "23505") return true;
    current = (current as { cause?: unknown }).cause;
  }
  return false;
}

const postgresStore: SprintStore = {
  async insert(row) {
    await getDb().insert(sprintRegistration).values(row);
  },
  async byId(id) {
    const [row] = await getDb().select().from(sprintRegistration).where(eq(sprintRegistration.id, id)).limit(1);
    return row ?? null;
  },
  async byTokenHash(hash) {
    const [row] = await getDb()
      .select()
      .from(sprintRegistration)
      .where(eq(sprintRegistration.accessTokenHash, hash))
      .limit(1);
    return row ?? null;
  },
  async otherVerified({ id, cohort, email }) {
    const [row] = await getDb()
      .select()
      .from(sprintRegistration)
      .where(
        and(
          eq(sprintRegistration.cohort, cohort),
          eq(sprintRegistration.email, email),
          ne(sprintRegistration.id, id),
          inArray(sprintRegistration.status, [...VERIFIED]),
        ),
      )
      .limit(1);
    return row ?? null;
  },
  async update(id, patch) {
    const [row] = await getDb()
      .update(sprintRegistration)
      .set({ ...patch, updatedAt: new Date() })
      .where(eq(sprintRegistration.id, id))
      .returning();
    return row ?? null;
  },
  async countCodeAttempt(id, max) {
    const rows = await getDb()
      .update(sprintRegistration)
      .set({ emailCodeAttempts: sql`${sprintRegistration.emailCodeAttempts} + 1`, updatedAt: new Date() })
      .where(and(eq(sprintRegistration.id, id), sql`${sprintRegistration.emailCodeAttempts} < ${max}`))
      .returning({ id: sprintRegistration.id });
    return rows.length > 0;
  },
  async remove(id) {
    await getDb().delete(sprintRegistration).where(eq(sprintRegistration.id, id));
  },
  async countPaid(cohort) {
    const [row] = await getDb()
      .select({ value: count() })
      .from(sprintRegistration)
      .where(and(eq(sprintRegistration.cohort, cohort), eq(sprintRegistration.status, "paid")));
    return row?.value ?? 0;
  },
  async sumPaid() {
    const [row] = await getDb()
      .select({ value: sql<number>`coalesce(sum(${sprintRegistration.amountXof}), 0)::int` })
      .from(sprintRegistration)
      .where(eq(sprintRegistration.status, "paid"));
    return row?.value ?? 0;
  },
  async list(cohort) {
    return getDb()
      .select()
      .from(sprintRegistration)
      .where(eq(sprintRegistration.cohort, cohort))
      .orderBy(desc(sprintRegistration.updatedAt))
      .limit(500);
  },
  async markPaid(id, { places, by, at }) {
    return getDb().transaction(async (tx) => {
      const [target] = await tx.select().from(sprintRegistration).where(eq(sprintRegistration.id, id)).limit(1);
      if (!target) return "not_awaiting";
      // Two confirmations at the same second must not sell an eleventh place.
      await tx.execute(sql`select pg_advisory_xact_lock(hashtext(${`aff-sprint:${target.cohort}`}))`);
      const [taken] = await tx
        .select({ value: count() })
        .from(sprintRegistration)
        .where(and(eq(sprintRegistration.cohort, target.cohort), eq(sprintRegistration.status, "paid")));
      if ((taken?.value ?? 0) >= places) return "full";
      const [row] = await tx
        .update(sprintRegistration)
        .set({ status: "paid", paidAt: at, paidConfirmedBy: by, updatedAt: at })
        .where(and(eq(sprintRegistration.id, id), eq(sprintRegistration.status, "awaiting_payment")))
        .returning();
      return row ?? "not_awaiting";
    });
  },
};

/** In-memory store for local development and tests without DATABASE_URL. Never used in production (see db/client.ts). */
const memory = ((globalThis as { __affSprintRegistrations?: Map<string, SprintRegistration> }).__affSprintRegistrations ??=
  new Map<string, SprintRegistration>());
const rows = () => [...memory.values()];

const memoryStore: SprintStore = {
  async insert(row) {
    memory.set(row.id, { ...row });
  },
  async byId(id) {
    return memory.get(id) ?? null;
  },
  async byTokenHash(hash) {
    return rows().find((r) => r.accessTokenHash === hash) ?? null;
  },
  async otherVerified({ id, cohort, email }) {
    return (
      rows().find(
        (r) =>
          r.id !== id && r.cohort === cohort && r.email === email && (VERIFIED as readonly string[]).includes(r.status),
      ) ?? null
    );
  },
  async update(id, patch) {
    const row = memory.get(id);
    if (!row) return null;
    if (patch.voucherCode && rows().some((r) => r.id !== id && r.voucherCode === patch.voucherCode)) {
      throw Object.assign(new Error("duplicate voucher"), { code: "23505" });
    }
    const next = { ...row, ...patch, updatedAt: new Date() };
    memory.set(id, next);
    return next;
  },
  async countCodeAttempt(id, max) {
    const row = memory.get(id);
    if (!row || row.emailCodeAttempts >= max) return false;
    memory.set(id, { ...row, emailCodeAttempts: row.emailCodeAttempts + 1 });
    return true;
  },
  async remove(id) {
    memory.delete(id);
  },
  async countPaid(cohort) {
    return rows().filter((r) => r.cohort === cohort && r.status === "paid").length;
  },
  async sumPaid() {
    return rows().reduce((sum, r) => (r.status === "paid" ? sum + r.amountXof : sum), 0);
  },
  async list(cohort) {
    return rows()
      .filter((r) => r.cohort === cohort)
      .sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime());
  },
  async markPaid(id, { places, by, at }) {
    const row = memory.get(id);
    if (!row) return "not_awaiting";
    if ((await memoryStore.countPaid(row.cohort)) >= places) return "full";
    if (row.status !== "awaiting_payment") return "not_awaiting";
    return (await memoryStore.update(id, { status: "paid", paidAt: at, paidConfirmedBy: by }))!;
  },
};

export function getSprintStore(): SprintStore {
  return isDatabaseConfigured() ? postgresStore : memoryStore;
}

export function __resetSprintStoreForTests(): void {
  memory.clear();
}

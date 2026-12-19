import { randomUUID } from "node:crypto";
import { eq, and } from "drizzle-orm";
import { getDb, isDatabaseConfigured } from "@/db/client";
import { payment } from "@/db/schema";
import type { EntitlementCode, PaymentProvider, PaymentStatus } from "@/types/domain";
import { demoPayments, demoId, type DemoPayment } from "@/lib/demo/bookings";

export type PaymentRecord = {
  id: string;
  userId: string;
  entitlementCode: EntitlementCode;
  provider: PaymentProvider;
  providerRef: string;
  amount: number;
  currency: string;
  status: PaymentStatus;
};

/**
 * Opens a payment transaction row in "pending" status before redirecting
 * the user to the provider. `providerRef` must be the provider's own
 * transaction id (CinetPay transaction_id / Stripe PaymentIntent id) —
 * it is what the webhook idempotency key is built from (unique index
 * payment_provider_ref_unique in db/schema.ts).
 */
export async function createPendingPayment(args: {
  userId: string;
  entitlementCode: EntitlementCode;
  provider: PaymentProvider;
  providerRef: string;
  amount: number;
  currency: string;
}): Promise<PaymentRecord> {
  if (!isDatabaseConfigured()) {
    const now = new Date().toISOString();
    const record: DemoPayment = {
      id: demoId("pay"),
      userId: args.userId,
      entitlementCode: args.entitlementCode,
      provider: args.provider,
      providerRef: args.providerRef,
      amount: args.amount,
      currency: args.currency,
      status: "pending",
      createdAt: now,
      updatedAt: now,
    };
    demoPayments.push(record);
    return record;
  }

  const db = getDb();
  const id = randomUUID();
  await db.insert(payment).values({
    id,
    userId: args.userId,
    entitlementCode: args.entitlementCode,
    provider: args.provider,
    providerRef: args.providerRef,
    amount: args.amount.toFixed(2),
    currency: args.currency,
    status: "pending",
  });
  return { id, status: "pending", ...args };
}

export async function findPaymentByProviderRef(
  provider: PaymentProvider,
  providerRef: string,
): Promise<PaymentRecord | null> {
  if (!isDatabaseConfigured()) {
    const found = demoPayments.find((p) => p.provider === provider && p.providerRef === providerRef);
    return found ?? null;
  }
  const db = getDb();
  const rows = await db
    .select()
    .from(payment)
    .where(and(eq(payment.provider, provider), eq(payment.providerRef, providerRef)))
    .limit(1);
  const row = rows[0];
  if (!row) return null;
  return {
    id: row.id,
    userId: row.userId,
    entitlementCode: row.entitlementCode as EntitlementCode,
    provider: row.provider as PaymentProvider,
    providerRef: row.providerRef,
    amount: Number(row.amount),
    currency: row.currency,
    status: row.status as PaymentStatus,
  };
}

export async function getPaymentById(id: string): Promise<PaymentRecord | null> {
  if (!isDatabaseConfigured()) {
    const found = demoPayments.find((p) => p.id === id);
    return found ?? null;
  }
  const db = getDb();
  const rows = await db.select().from(payment).where(eq(payment.id, id)).limit(1);
  const row = rows[0];
  if (!row) return null;
  return {
    id: row.id,
    userId: row.userId,
    entitlementCode: row.entitlementCode as EntitlementCode,
    provider: row.provider as PaymentProvider,
    providerRef: row.providerRef,
    amount: Number(row.amount),
    currency: row.currency,
    status: row.status as PaymentStatus,
  };
}

/**
 * Moves a payment from "pending" to a terminal status. Returns
 * `transitioned: false` when the payment was already in that status (or
 * any non-pending status) — the caller (webhook handler) uses this to
 * decide whether downstream effects (granting the entitlement, confirming
 * the booking) still need to run. This is the core of webhook idempotency:
 * a retried "succeeded" callback for an already-succeeded payment is a
 * no-op here, so it can never grant a second entitlement.
 */
export async function markPaymentStatus(
  paymentId: string,
  status: PaymentStatus,
  rawPayload?: unknown,
): Promise<{ transitioned: boolean; record: PaymentRecord | null }> {
  if (!isDatabaseConfigured()) {
    const record = demoPayments.find((p) => p.id === paymentId);
    if (!record) return { transitioned: false, record: null };
    if (record.status !== "pending") {
      return { transitioned: false, record };
    }
    record.status = status;
    record.updatedAt = new Date().toISOString();
    return { transitioned: true, record };
  }

  const db = getDb();
  const result = await db
    .update(payment)
    .set({ status, rawPayload: rawPayload as object | undefined, updatedAt: new Date() })
    .where(and(eq(payment.id, paymentId), eq(payment.status, "pending")))
    .returning();

  if (result.length === 0) {
    const existing = await getPaymentById(paymentId);
    return { transitioned: false, record: existing };
  }

  const row = result[0];
  return {
    transitioned: true,
    record: {
      id: row.id,
      userId: row.userId,
      entitlementCode: row.entitlementCode as EntitlementCode,
      provider: row.provider as PaymentProvider,
      providerRef: row.providerRef,
      amount: Number(row.amount),
      currency: row.currency,
      status: row.status as PaymentStatus,
    },
  };
}

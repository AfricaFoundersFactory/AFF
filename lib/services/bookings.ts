import { randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import { getDb, isDatabaseConfigured } from "@/db/client";
import { booking } from "@/db/schema";
import type { BookingStatus, EntitlementCode } from "@/types/domain";
import { demoBookings, demoId, type DemoBooking } from "@/lib/demo/bookings";

export type BookingRecord = {
  id: string;
  userId: string;
  entitlementCode: EntitlementCode;
  paymentId: string | null;
  objective: string | null;
  slotStartsAt: string | null;
  status: BookingStatus;
  reportUrl: string | null;
};

function fromRow(row: typeof booking.$inferSelect): BookingRecord {
  return {
    id: row.id,
    userId: row.userId,
    entitlementCode: row.entitlementCode as EntitlementCode,
    paymentId: row.paymentId,
    objective: row.objective,
    slotStartsAt: row.slotStartsAt ? row.slotStartsAt.toISOString() : null,
    status: row.status as BookingStatus,
    reportUrl: row.reportUrl,
  };
}

export async function createDraftBooking(userId: string, entitlementCode: EntitlementCode): Promise<BookingRecord> {
  if (!isDatabaseConfigured()) {
    const now = new Date().toISOString();
    const record: DemoBooking = {
      id: demoId("book"),
      userId,
      entitlementCode,
      paymentId: null,
      objective: null,
      slotStartsAt: null,
      status: "draft",
      reportUrl: null,
      createdAt: now,
      updatedAt: now,
    };
    demoBookings.push(record);
    return record;
  }

  const db = getDb();
  const id = randomUUID();
  await db.insert(booking).values({ id, userId, entitlementCode, status: "draft" });
  return { id, userId, entitlementCode, paymentId: null, objective: null, slotStartsAt: null, status: "draft", reportUrl: null };
}

export async function getBooking(id: string): Promise<BookingRecord | null> {
  if (!isDatabaseConfigured()) {
    return demoBookings.find((b) => b.id === id) ?? null;
  }
  const db = getDb();
  const rows = await db.select().from(booking).where(eq(booking.id, id)).limit(1);
  const row = rows[0];
  return row ? fromRow(row) : null;
}

export async function setBookingObjective(id: string, objective: string): Promise<void> {
  if (!isDatabaseConfigured()) {
    const record = demoBookings.find((b) => b.id === id);
    if (record) {
      record.objective = objective;
      record.updatedAt = new Date().toISOString();
    }
    return;
  }
  const db = getDb();
  await db.update(booking).set({ objective, updatedAt: new Date() }).where(eq(booking.id, id));
}

export async function setBookingSlot(id: string, slotStartsAt: string): Promise<void> {
  if (!isDatabaseConfigured()) {
    const record = demoBookings.find((b) => b.id === id);
    if (record) {
      record.slotStartsAt = slotStartsAt;
      record.status = "awaiting_payment";
      record.updatedAt = new Date().toISOString();
    }
    return;
  }
  const db = getDb();
  await db
    .update(booking)
    .set({ slotStartsAt: new Date(slotStartsAt), status: "awaiting_payment", updatedAt: new Date() })
    .where(eq(booking.id, id));
}

export async function attachPaymentToBooking(id: string, paymentId: string): Promise<void> {
  if (!isDatabaseConfigured()) {
    const record = demoBookings.find((b) => b.id === id);
    if (record) {
      record.paymentId = paymentId;
      record.updatedAt = new Date().toISOString();
    }
    return;
  }
  const db = getDb();
  await db.update(booking).set({ paymentId, updatedAt: new Date() }).where(eq(booking.id, id));
}

/**
 * Confirms a booking once its payment has succeeded. Kept idempotent the
 * same way payment status transitions are: re-confirming an
 * already-confirmed booking is a harmless no-op, never a double-send of a
 * confirmation email/notification (mission §22 — Resend wiring lands later,
 * but the status machine here is already safe for it).
 */
export async function confirmBooking(id: string): Promise<{ transitioned: boolean }> {
  if (!isDatabaseConfigured()) {
    const record = demoBookings.find((b) => b.id === id);
    if (!record) return { transitioned: false };
    if (record.status === "confirmed" || record.status === "completed") {
      return { transitioned: false };
    }
    record.status = "confirmed";
    record.updatedAt = new Date().toISOString();
    return { transitioned: true };
  }

  const db = getDb();
  const current = await getBooking(id);
  if (!current || current.status === "confirmed" || current.status === "completed") {
    return { transitioned: false };
  }
  await db.update(booking).set({ status: "confirmed", updatedAt: new Date() }).where(eq(booking.id, id));
  return { transitioned: true };
}

export async function getBookingByPaymentId(paymentId: string): Promise<BookingRecord | null> {
  if (!isDatabaseConfigured()) {
    return demoBookings.find((b) => b.paymentId === paymentId) ?? null;
  }
  const db = getDb();
  const rows = await db.select().from(booking).where(eq(booking.paymentId, paymentId)).limit(1);
  const row = rows[0];
  return row ? fromRow(row) : null;
}

/**
 * Reuses an existing in-progress booking for this user+pack if one exists
 * (so reloading the booking page doesn't spawn a new draft every time),
 * otherwise starts a fresh one.
 */
export async function getOrCreateDraftBooking(userId: string, entitlementCode: EntitlementCode): Promise<BookingRecord> {
  const existing = (await listBookingsForUser(userId)).find(
    (b) => b.entitlementCode === entitlementCode && (b.status === "draft" || b.status === "awaiting_payment"),
  );
  if (existing) return existing;
  return createDraftBooking(userId, entitlementCode);
}

export async function listBookingsForUser(userId: string): Promise<BookingRecord[]> {
  if (!isDatabaseConfigured()) {
    return demoBookings.filter((b) => b.userId === userId);
  }
  const db = getDb();
  const rows = await db.select().from(booking).where(eq(booking.userId, userId));
  return rows.map(fromRow);
}

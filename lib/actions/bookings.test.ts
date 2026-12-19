import { beforeEach, describe, expect, it, vi } from "vitest";

// Same rationale as lib/actions/investors.test.ts: revalidatePath throws
// outside a real Next.js request. getSession() is NOT mocked — in the test
// environment DATABASE_URL is unset, so it already takes its real
// demo-session fallback branch (lib/auth/session.ts), which never touches
// next/headers.
vi.mock("next/cache", () => ({ revalidatePath: () => {} }));

import {
  createBookingAction,
  setBookingObjectiveAction,
  selectSlotAndCheckoutAction,
  simulateDemoPaymentResultAction,
  getBookingForCurrentUserAction,
} from "./bookings";
import { __resetBookingStoresForTests } from "@/lib/demo/bookings";
import { createDraftBooking } from "@/lib/services/bookings";
import { demoUser } from "@/lib/demo";

// Mission §29: "IDOR" is explicitly called out as a required security test.
// The demo session always resolves to demoUser — these tests exercise the
// actual ownership check (booking.userId !== session.user.id), which is
// identical in shape once real multi-user auth replaces the demo fallback.
describe("booking Server Actions reject access to bookings the caller does not own", () => {
  beforeEach(() => {
    __resetBookingStoresForTests();
  });

  it("getBookingForCurrentUserAction returns null for a booking owned by someone else", async () => {
    const othersBooking = await createDraftBooking("someone-else", "AFF_DIAGNOSTIC");
    const result = await getBookingForCurrentUserAction(othersBooking.id);
    expect(result).toBeNull();
  });

  it("setBookingObjectiveAction refuses to edit a booking owned by someone else", async () => {
    const othersBooking = await createDraftBooking("someone-else", "AFF_DIAGNOSTIC");
    const result = await setBookingObjectiveAction(othersBooking.id, "Try to hijack this booking");
    expect(result).toEqual({ ok: false, error: "not_found" });
  });

  it("selectSlotAndCheckoutAction refuses to open a checkout for a booking owned by someone else", async () => {
    const othersBooking = await createDraftBooking("someone-else", "AFF_DIAGNOSTIC");
    const result = await selectSlotAndCheckoutAction(othersBooking.id, "2026-02-01T10:00:00.000Z", "fr");
    expect(result).toEqual({ ok: false, error: "not_found" });
  });

  it("simulateDemoPaymentResultAction refuses to settle a payment on a booking owned by someone else", async () => {
    const othersBooking = await createDraftBooking("someone-else", "AFF_DIAGNOSTIC");
    const result = await simulateDemoPaymentResultAction(othersBooking.id, "any-ref", true);
    expect(result).toEqual({ ok: false });
  });
});

describe("booking Server Actions happy path (own bookings)", () => {
  beforeEach(() => {
    __resetBookingStoresForTests();
  });

  it("creates a draft booking and lets the owner set its objective", async () => {
    const created = await createBookingAction("AFF_DIAGNOSTIC");
    expect(created.ok).toBe(true);
    if (!created.ok) return;

    expect(created.booking.userId).toBe(demoUser.id);

    const updated = await setBookingObjectiveAction(created.booking.id, "Valider mon prix B2B");
    expect(updated.ok).toBe(true);
    if (updated.ok) {
      expect(updated.booking.objective).toBe("Valider mon prix B2B");
    }
  });

  it("rejects booking a non-bookable code (e.g. AFF_SCORE_FREE has no checkout)", async () => {
    const result = await createBookingAction("AFF_SCORE_FREE");
    expect(result).toEqual({ ok: false, error: "not_bookable" });
  });
});

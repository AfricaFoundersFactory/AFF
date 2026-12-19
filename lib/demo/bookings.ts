import type { BookingStatus, EntitlementCode, PaymentStatus } from "@/types/domain";

/**
 * In-memory demo store for the booking/payment/entitlement flow, used only
 * when DATABASE_URL is not set (see db/client.ts). Mirrors the shape of the
 * real `booking`/`payment`/`entitlement` tables closely enough that the UI
 * and server actions never need to branch on which store is active — only
 * lib/services/{bookings,payments,entitlements}.ts do that.
 */
export type DemoPayment = {
  id: string;
  userId: string;
  entitlementCode: EntitlementCode;
  provider: "cinetpay" | "stripe";
  providerRef: string;
  amount: number;
  currency: string;
  status: PaymentStatus;
  createdAt: string;
  updatedAt: string;
};

export type DemoBooking = {
  id: string;
  userId: string;
  entitlementCode: EntitlementCode;
  paymentId: string | null;
  objective: string | null;
  slotStartsAt: string | null;
  status: BookingStatus;
  reportUrl: string | null;
  createdAt: string;
  updatedAt: string;
};

export type DemoEntitlement = {
  id: string;
  userId: string;
  code: EntitlementCode;
  grantedAt: string;
  source: string;
};

export const demoBookings: DemoBooking[] = [];
export const demoPayments: DemoPayment[] = [];
export const demoEntitlements: DemoEntitlement[] = [];

let counter = 0;
export function demoId(prefix: string): string {
  counter += 1;
  return `${prefix}_demo_${Date.now()}_${counter}`;
}

/** Test-only: clears every in-memory store so booking/payment tests don't leak state across cases. */
export function __resetBookingStoresForTests(): void {
  demoBookings.length = 0;
  demoPayments.length = 0;
  demoEntitlements.length = 0;
}

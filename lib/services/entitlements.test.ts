import { beforeEach, describe, expect, it } from "vitest";
import { __resetBookingStoresForTests } from "@/lib/demo/bookings";
import { grantEntitlement, hasEntitlement, listEntitlements } from "./entitlements";

// Mission §23: "Un paiement réussi ne doit PAS se contenter d'un état UI
// client... Webhook idempotent." grantEntitlement is the only write path
// into the entitlement store, and it must be safe to call twice.
describe("entitlement grants are idempotent", () => {
  beforeEach(() => {
    __resetBookingStoresForTests();
  });

  it("granting the same code twice for the same user only creates one entitlement", async () => {
    const first = await grantEntitlement("user-1", "AFF_DIAGNOSTIC", "payment:p1");
    const second = await grantEntitlement("user-1", "AFF_DIAGNOSTIC", "payment:p1-retry");

    expect(first).toEqual({ granted: true, alreadyHeld: false });
    expect(second).toEqual({ granted: false, alreadyHeld: true });
    expect(await listEntitlements("user-1")).toEqual(["AFF_DIAGNOSTIC"]);
  });

  it("never leaks one user's entitlement into another user's check", async () => {
    await grantEntitlement("user-1", "FOUNDER_OS", "payment:p1");

    expect(await hasEntitlement("user-1", "FOUNDER_OS")).toBe(true);
    expect(await hasEntitlement("user-2", "FOUNDER_OS")).toBe(false);
  });

  it("the same user can hold several distinct entitlement codes", async () => {
    await grantEntitlement("user-1", "AFF_DIAGNOSTIC", "payment:p1");
    await grantEntitlement("user-1", "DECISION_ROOM", "payment:p2");

    expect(await listEntitlements("user-1")).toEqual(
      expect.arrayContaining(["AFF_DIAGNOSTIC", "DECISION_ROOM"]),
    );
  });
});

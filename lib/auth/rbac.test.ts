import { describe, expect, it } from "vitest";
import { assertSuperAdmin, isSuperAdmin } from "./rbac";

// Mission §20/§29: /admin's double server-side guard relies on this
// assertion never being fooled by an adjacent-but-wrong role. super_admin
// is a distinct platform role, never implied by admin/expert/founder.
describe("isSuperAdmin / assertSuperAdmin — the /admin double guard's core check", () => {
  it("only the super_admin role passes", () => {
    expect(isSuperAdmin(["super_admin"])).toBe(true);
    expect(isSuperAdmin(["founder"])).toBe(false);
    expect(isSuperAdmin(["admin"])).toBe(false);
    expect(isSuperAdmin(["expert"])).toBe(false);
    expect(isSuperAdmin(["investor"])).toBe(false);
    expect(isSuperAdmin([])).toBe(false);
  });

  it("a user holding several roles still needs super_admin specifically among them", () => {
    expect(isSuperAdmin(["founder", "expert"])).toBe(false);
    expect(isSuperAdmin(["founder", "super_admin"])).toBe(true);
  });

  it("assertSuperAdmin throws for a null session (never silently allows)", () => {
    expect(() => assertSuperAdmin(null)).toThrow();
  });

  it("assertSuperAdmin throws for a session with the wrong role, even 'admin'", () => {
    expect(() => assertSuperAdmin({ user: { roles: ["admin"] } })).toThrow();
    expect(() => assertSuperAdmin({ user: { roles: ["founder"] } })).toThrow();
  });

  it("assertSuperAdmin does not throw for a real super_admin session", () => {
    expect(() => assertSuperAdmin({ user: { roles: ["super_admin"] } })).not.toThrow();
  });
});

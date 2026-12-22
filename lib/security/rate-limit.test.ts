import { beforeEach, describe, expect, it } from "vitest";
import {
  __resetRateLimitForTests,
  checkRateLimit,
  hashClientIdentifier,
  isHoneypotFilled,
} from "./rate-limit";

describe("public form rate-limiting & abuse protection", () => {
  beforeEach(() => {
    __resetRateLimitForTests();
  });

  it("allows requests within the window limit and blocks bursts over the limit", () => {
    const t0 = 1_700_000_000_000;
    expect(checkRateLimit({ bucket: "newsletter", key: "ip1", limit: 2, windowMs: 60_000, nowMs: t0 }).allowed).toBe(true);
    expect(checkRateLimit({ bucket: "newsletter", key: "ip1", limit: 2, windowMs: 60_000, nowMs: t0 + 1000 }).allowed).toBe(true);

    const blocked = checkRateLimit({ bucket: "newsletter", key: "ip1", limit: 2, windowMs: 60_000, nowMs: t0 + 2000 });
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSeconds).toBeGreaterThan(0);

    // After window elapses, allowed again
    expect(checkRateLimit({ bucket: "newsletter", key: "ip1", limit: 2, windowMs: 60_000, nowMs: t0 + 61_000 }).allowed).toBe(true);
  });

  it("hashes client identifiers deterministically without exposing raw IPs", () => {
    const h1 = hashClientIdentifier("203.0.113.42, 10.0.0.1");
    const h2 = hashClientIdentifier("203.0.113.42");
    expect(h1).toBe(h2);
    expect(h1).not.toContain("203.0.113.42");
  });

  it("detects filled honeypot fields", () => {
    expect(isHoneypotFilled("")).toBe(false);
    expect(isHoneypotFilled("   ")).toBe(false);
    expect(isHoneypotFilled("https://spam.example")).toBe(true);
  });
});

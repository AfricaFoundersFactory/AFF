import { describe, it, expect, afterEach } from "vitest";
import { assertProductionDatabaseReady } from "./client";

describe("assertProductionDatabaseReady", () => {
  const original = { ...process.env };

  afterEach(() => {
    process.env = { ...original };
  });

  it("does nothing outside production", async () => {
    Object.assign(process.env, { NODE_ENV: "test" });
    delete process.env.DATABASE_URL;
    await expect(assertProductionDatabaseReady()).resolves.toBeUndefined();
  });

  it("throws in production when DATABASE_URL is missing", async () => {
    Object.assign(process.env, { NODE_ENV: "production" });
    delete process.env.DATABASE_URL;
    delete process.env.AFF_ALLOW_DEMO_STORE_IN_PRODUCTION;
    await expect(assertProductionDatabaseReady()).rejects.toThrow(/DATABASE_URL is not set/);
  });

  it("allows an explicit opt-out even in production", async () => {
    Object.assign(process.env, { NODE_ENV: "production" });
    delete process.env.DATABASE_URL;
    process.env.AFF_ALLOW_DEMO_STORE_IN_PRODUCTION = "true";
    await expect(assertProductionDatabaseReady()).resolves.toBeUndefined();
  });
});

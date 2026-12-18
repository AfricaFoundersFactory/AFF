#!/usr/bin/env node
/**
 * pnpm admin:create — mission §21.
 *
 * - Prompts for an email, validates it.
 * - Creates a real account via Better Auth (so the password hash is
 *   produced and verified exactly the way sign-in later checks it).
 * - Generates a cryptographically random password, shown exactly once.
 * - Stores only the hash (Better Auth's own account table) — this script
 *   never writes the plaintext password anywhere (no file, no .env, no
 *   stdout log capture target, no git).
 * - Sets must_change_password = true so the owner is forced to change it
 *   on first login (the dashboard/admin layer must enforce this — see
 *   AFF_R03_AUTH_DB.md for the remaining wiring once a real login flow
 *   exists).
 * - Logs the creation to audit_log — action + target user id only, never
 *   the password.
 * - TOTP/2FA is NOT implemented yet. Better Auth supports a twoFactor
 *   plugin; wiring it is called out as a TODO before this goes to
 *   production (mission §21 point 10) rather than faked here.
 *
 * Requires DATABASE_URL to be set to a real Postgres instance with
 * migrations applied (`pnpm db:migrate`). Refuses to run otherwise.
 */
import { randomBytes } from "node:crypto";
import * as readline from "node:readline/promises";
import { stdin, stdout } from "node:process";

async function main() {
  if (!process.env.DATABASE_URL) {
    console.error(
      "DATABASE_URL is not set. This script creates a real account and refuses " +
        "to run against the in-memory demo mode. See AFF_R03_AUTH_DB.md.",
    );
    process.exit(1);
  }

  // Imported dynamically, after the DATABASE_URL check, so a missing DB
  // never crashes at import time for an unrelated reason.
  const { getAuth } = await import("../lib/auth/better-auth");
  const { getDb } = await import("../db/client");
  const { userRole, auditLog } = await import("../db/schema");

  // Interactive by default; ADMIN_EMAIL/ADMIN_NAME let this run
  // non-interactively (CI/automation) without changing the prompted path.
  let email = process.env.ADMIN_EMAIL?.trim() ?? "";
  let name = process.env.ADMIN_NAME?.trim() ?? "";
  if (!email) {
    const rl = readline.createInterface({ input: stdin, output: stdout });
    email = (await rl.question("Super admin email: ")).trim();
    name = (await rl.question("Full name: ")).trim() || email;
    rl.close();
  }
  name = name || email;

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailPattern.test(email)) {
    console.error(`"${email}" does not look like a valid email address.`);
    process.exit(1);
  }

  // Cryptographically random password: 24 bytes -> 32 base64url chars.
  const password = randomBytes(24).toString("base64url");

  const auth = getAuth();
  const result = await auth.api.signUpEmail({
    body: { email, name, password },
  });

  if (!result?.user?.id) {
    console.error("Account creation failed — Better Auth returned no user.");
    process.exit(1);
  }

  const db = getDb();
  await db
    .insert(userRole)
    .values({ userId: result.user.id, role: "super_admin", mustChangePassword: true })
    .onConflictDoUpdate({
      target: userRole.userId,
      set: { role: "super_admin", mustChangePassword: true },
    });

  await db.insert(auditLog).values({
    id: randomBytes(16).toString("hex"),
    actorUserId: null, // run from the CLI by the owner, not another user
    action: "admin:create",
    targetUserId: result.user.id,
    metadata: { email },
  });

  console.log("\nSuper admin account created.");
  console.log(`  Email:    ${email}`);
  console.log(`  Password: ${password}`);
  console.log(
    "\nThis password is shown ONCE and is not stored anywhere in plaintext — " +
      "save it now in a password manager. The account must change it on first " +
      "login (must_change_password = true). TOTP is not yet enforced; do this " +
      "before using this account in production.\n",
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

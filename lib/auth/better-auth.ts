import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { getDb, isDatabaseConfigured } from "@/db/client";
import * as schema from "@/db/schema";
import { sendPasswordResetEmail } from "@/lib/email/send";

/**
 * Real Better Auth instance — only constructed when DATABASE_URL is set.
 * Importing this module is still safe with no database: the instance is
 * created lazily so a build or test run with no Postgres never touches it.
 *
 * BETTER_AUTH_SECRET must be a real random secret the owner generates and
 * stores as an environment variable/network secret on the deployment
 * environment — never hardcoded, never committed. See AFF_R03_AUTH_DB.md.
 */
function createAuth() {
  return betterAuth({
    database: drizzleAdapter(getDb(), {
      provider: "pg",
      schema: {
        user: schema.user,
        session: schema.session,
        account: schema.account,
        verification: schema.verification,
      },
    }),
    secret: process.env.BETTER_AUTH_SECRET,
    emailAndPassword: {
      enabled: true,
      requireEmailVerification: false,
      sendResetPassword: async ({ user, url }) => {
        // Default to French — this app has no per-user locale preference
        // stored yet; the link itself works regardless of email language.
        await sendPasswordResetEmail(user.email, "fr", { resetUrl: url });
      },
    },
  });
}

let instance: ReturnType<typeof createAuth> | null = null;

export function getAuth() {
  if (!isDatabaseConfigured()) {
    throw new Error(
      "getAuth() called without DATABASE_URL set. Callers must check " +
        "isDatabaseConfigured() first and fall back to the demo session.",
    );
  }
  if (!instance) {
    instance = createAuth();
  }
  return instance;
}

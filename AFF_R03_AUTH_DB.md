# AFF R03 — Auth & Database Foundation

Phase 4 of the mission. This lays the foundation; it does not cut the app
over to requiring a real login (see "What this phase deliberately does not
do" below).

## ORM choice: Drizzle, not Prisma

The mission flags that Prisma, if chosen, needs justification — implying it
isn't the obvious default here. **Drizzle ORM** was chosen instead:

- No code-generation step (`prisma generate`) on every schema change or
  before every build — one less thing that can be stale or forgotten.
- Migrations are plain, readable SQL files (`db/migrations/*.sql`), easy to
  review in a PR and easy for the owner to run by hand on Coolify if ever
  needed, without a Prisma-specific migration engine.
- Lower runtime footprint and faster cold starts, which matters for a
  Next.js app that may deploy server actions/route handlers frequently.
- Better Auth has an official, well-maintained Drizzle adapter
  (`better-auth/adapters/drizzle`), used here as-is.

## What was built

- `db/schema.ts` — the full schema: Better Auth's own tables (`user`,
  `session`, `account`, `verification` — shape dictated by Better Auth, not
  by us) plus AFF's application tables: `user_role` (platform role,
  **including `super_admin`**), `startup`, `startup_membership`,
  `entitlement` (one row per granted product, mission §23's 13 codes),
  `payment` (idempotent on `(provider, provider_ref)`), `booking` (the
  pack → objective → slot → payment → confirmation → session → report
  workflow, mission §24), and `audit_log` (append-only, never stores
  secrets).
- `db/client.ts` — lazy Postgres connection. **Importing it is always
  safe**; only calling `getDb()` requires `DATABASE_URL`.
- `lib/auth/better-auth.ts` — Better Auth instance (email/password enabled),
  constructed lazily, only when `DATABASE_URL` is set.
- `app/api/auth/[...all]/route.ts` — Better Auth's Next.js route handler,
  returns a 503 with a clear message if the database isn't configured
  instead of crashing.
- `lib/auth/rbac.ts` — `getUserRole`, `isSuperAdmin`, `assertSuperAdmin`.
- `app/[locale]/admin/` — scaffold, protected twice: the layout 404s the
  whole section outright with no database configured (there can be no
  super_admin without one), and otherwise requires a real session whose
  role is `super_admin`. Never linked from Founder navigation.
- `scripts/admin-create.ts` (`pnpm admin:create`) — mission §21, verified
  end-to-end against a real (local, throwaway, dev-only) Postgres instance
  in this sandbox: prompts for an email (or reads `ADMIN_EMAIL`/
  `ADMIN_NAME` for non-interactive use), validates it, creates the account
  through Better Auth itself (so the password hash is produced and later
  verified the same way), generates a cryptographically random password
  shown exactly once, sets `must_change_password = true`, and writes an
  `audit_log` row with the action and target user id — **never** the
  password. TOTP/2FA is **not** implemented yet (Better Auth has a
  `twoFactor` plugin for this) — call this out explicitly before using any
  super_admin account in production, per mission §21 point 10.
- `.env.example` — variable **names** only, every value blank. Payment and
  email variable names are listed already (Phase 7 isn't wired yet) so the
  shape is visible early; nothing here is a real credential.

## What this phase deliberately does not do

**`lib/auth/session.ts` does not require a real session yet.** With no
`DATABASE_URL` set — which is the state of this repository, this sandbox,
and presumably CI until the owner provisions Postgres — `getSession()`
keeps returning the same hardcoded demo user the app always had, so the
public demo dashboard keeps working for anyone who opens it, exactly as
before. This was a deliberate choice, not an oversight: flipping the
dashboard's gate to require a real login before a real sign-up flow exists
in the UI would lock out the one working demo experience the app has,
with no way back in through the product itself.

Once `DATABASE_URL` is set, `getSession()` automatically switches to
resolving real Better Auth sessions — no other file needs to change, since
every caller already treats `null` as "redirect to sign-in" (this was
already true of the pre-R03 demo shim).

## Activating it for real (owner's infra, not done here)

1. Provision PostgreSQL on Coolify (or wherever `main` eventually deploys).
2. Set `DATABASE_URL` and a freshly generated `BETTER_AUTH_SECRET`
   (`openssl rand -base64 32`) as real environment variables/secrets on
   that environment — never commit them.
3. Run `pnpm db:migrate` against that database (applies
   `db/migrations/0000_fresh_post.sql`, already generated and verified
   against a local Postgres in this sandbox).
4. Run `pnpm admin:create` once, from a shell that has `DATABASE_URL`, to
   create the first real `super_admin` account.
5. Build a real sign-in/sign-up UI wired to Better Auth's client (the
   current `/sign-in` page is still a static form stub — wiring it is
   follow-up work, not part of this phase).
6. Only after (5) exists and has been exercised: decide whether/when to
   require a real session for `/dashboard` (today it still serves the demo
   session when no database is configured, which is correct and
   intentional for now).

## Verification performed in this sandbox

A local, throwaway PostgreSQL 16 instance (already installed in this
container, dev-only password, never used anywhere else) was used to prove
the schema and auth wiring are actually correct, not just type-checked:

- `pnpm db:generate` produced `db/migrations/0000_fresh_post.sql`.
- `pnpm db:migrate` applied it; all 11 tables were created.
- `pnpm admin:create` (non-interactively) created a real account via
  Better Auth, and the database was inspected directly afterwards:
  `user_role.role = 'super_admin'`, `must_change_password = true`, the
  `account.password` column held a 161-character hash (not the plaintext
  password), and `audit_log` recorded the action with the target user id
  and email — no password anywhere.
- `pnpm test` / `tsc --noEmit` / `pnpm run lint` / `pnpm run build` all
  pass with **no** `DATABASE_URL` set (the state this repository ships
  in), confirming the whole foundation is additive and doesn't risk the
  existing demo experience.

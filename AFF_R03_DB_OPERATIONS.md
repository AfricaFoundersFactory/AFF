# AFF R03 — Database operations

## Environment variables

| Variable | Required for | Notes |
|---|---|---|
| `DATABASE_URL` | Any real persistence | `postgresql://user:password@host:5432/dbname`. Without it, the app runs entirely on in-memory demo data — fine for local dev, **refused in production** (see below). |
| `BETTER_AUTH_SECRET` | Auth | Random 32+ byte secret. `openssl rand -base64 32`. |
| `BETTER_AUTH_URL` | Auth in production | Public base URL used for callback/redirect construction. |
| `AFF_ALLOW_DEMO_STORE_IN_PRODUCTION` | Only for a non-public env that sets `NODE_ENV=production` anyway | Explicit opt-out of the fail-fast guard. Never set for a real public launch. |

Payment and email variables (`CINETPAY_*`, `STRIPE_*`, `RESEND_*`) are documented in `.env.example` and in the respective feature docs.

## Fail-fast / fail-closed policy

With `NODE_ENV=production`, `instrumentation.ts` calls `assertProductionDatabaseReady()` (`db/client.ts`) at process boot:

- If `DATABASE_URL` is unset → the process throws and never starts.
- If `DATABASE_URL` is set but Postgres is unreachable (`select 1` fails) → the process throws and never starts.
- The app **never** silently continues on the in-memory demo store in production.

`GET /api/health/db` gives the same signal after boot, for a load balancer / uptime check to catch a database that goes down later (503 when down).

## First deploy — provisioning a fresh database

```bash
# 1. Point at the target Postgres instance
export DATABASE_URL="postgresql://user:password@host:5432/aff_production"

# 2. Apply every migration in db/migrations, in order
pnpm db:migrate

# 3. Verify the schema landed correctly (read-only, writes nothing)
pnpm db:seed
```

`pnpm db:seed` is not a seed in the traditional sense — AFF R03 has no required or sensitive seed data (entitlement codes and mentor pack pricing live as code constants in `lib/mentor/catalog.ts`, not database rows). It is a smoke test that confirms every expected table exists and reports its row count, without writing anything.

## Ongoing schema changes

```bash
# After editing db/schema.ts:
pnpm db:generate   # writes a new db/migrations/NNNN_*.sql + updates meta/
pnpm db:migrate    # applies any migration not yet recorded in the target DB
```

Migrations are append-only SQL files under `db/migrations/`, tracked by Drizzle's own `__drizzle_migrations` bookkeeping table (created automatically on first `db:migrate`). Never hand-edit an already-applied migration file — generate a new one.

## Verified this session

- `pnpm db:generate` run against a real local Postgres 16 instance produced `db/migrations/0000_fresh_post.sql` (11 tables, matching `db/schema.ts` exactly).
- `pnpm db:migrate` applied cleanly to a genuinely empty, freshly created database (`aff_migrate_test`), confirmed via `\dt` showing all 11 tables, then the test database was dropped.
- `pnpm db:seed` run against the long-lived local dev database used throughout this session (which already has real rows from the Phase 4 `admin:create` verification) correctly reported existing row counts — confirming it reads real state, not a fabricated success.

## Backups

No automated backup job is configured in this repository (mission explicitly keeps infrastructure/deployment out of scope for this phase — "Backups prévus" per the mission was a design intent, not something this codebase can provision without access to the target Postgres host). The owner's Coolify/Postgres host should have `pg_dump`-based scheduled backups configured at the infrastructure level before any real user data exists.

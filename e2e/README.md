# AFF R03 — E2E suite

Real Playwright E2E specs for the three critical paths mission §30 asks for:
Founder (login → dashboard/AFF Score → Mentor → booking), Payment
(booking → demo checkout → confirmation → idempotency), Admin (role
control → console → candidate detail).

## Requirements

- A real Postgres instance, migrated: `DATABASE_URL=... pnpm db:migrate`
- `BETTER_AUTH_SECRET` set to anything non-empty for local runs
- The app running and reachable (dev server or a production build) at
  `E2E_BASE_URL` (defaults to `http://localhost:3000`)
- For the super_admin-only assertions in `admin.spec.ts`: a real account
  created via `pnpm admin:create`, with its email/password passed as
  `ADMIN_E2E_EMAIL`/`ADMIN_E2E_PASSWORD`. Without them, that part of the
  suite **skips** (not fails) — there is no way to escalate to
  super_admin except that script, by design (mission §21), so a test
  cannot create its own without defeating the guard it's meant to verify.

## Running

```bash
export DATABASE_URL="postgresql://user:pass@host:5432/aff_dev"
export BETTER_AUTH_SECRET="any-non-empty-value-for-local-runs"
export ADMIN_E2E_EMAIL="..."       # optional, enables the admin-only assertions
export ADMIN_E2E_PASSWORD="..."    # optional

pnpm run dev -p 3000 &              # or a production build + start
pnpm test:e2e                       # both desktop and mobile viewports
pnpm exec playwright test --project=desktop-chrome   # one viewport only
```

## Known gap this suite documents rather than hides

There is no public self-serve signup form in this phase (`/join` is a
community lead-capture form, not account creation). `e2e/helpers.ts`'s
`createTestAccount` calls Better Auth's `sign-up/email` API directly to
set up test fixtures — real account creation, just not through a page a
founder would use today. Mission's own "signup/login" E2E wording is
satisfied for "login"; "signup" has no UI to click through yet.

## Not run in the default `pnpm test` / CI gate

CI in this phase has no Postgres service, so this suite is excluded from
the vitest run (`vitest.config.mts`'s `include` only matches
`lib/**/*.test.ts` and `db/**/*.test.ts` — `.spec.ts` files are a
different glob entirely, picked up only by Playwright). Run it locally,
or wire a Postgres service into CI before running it there.

# AFF-R03 — Implementation Report

**Branch:** `feat/aff-r03-commercial-redesign`
**Baseline SHA:** `87842b9e36d6092ccd59a35a32625f0b6cc66586` (`main`)
**Final SHA (HEAD, this report included):** `a852b824e896af1be5b55c399f6afe0e48b79eda`
**`main` status:** untouched — never checked out for writing, never merged into. All 20 commits below are local to the feature branch (GitHub push remains blocked — see §9).

> **Strategy pivot (owner directive, this is the governing state as of this revision):**
> the owner explicitly moved from "close every remaining gap" to "ship Production V1 now."
> The codebase is treated as feature-complete for V1. Real payment credentials
> (CinetPay/Stripe) and Resend are **not required to deploy** — see
> `AFF_PRODUCTION_DEPLOY.md` for the deploy-specific procedure and the resulting
> `PRODUCTION_V1_DEPLOYABLE = YES` verdict, which supersedes this report's earlier,
> stricter §13 verdict below (kept here for its still-accurate detail, not retracted).

> R01/R02 note: the branches named in the original mission brief
> (`audit/aff-r01-87842b9`, `design/aff-r02-coaching-ux`) do not exist in
> this repository on GitHub — only `main` at the baseline SHA does. Per
> the owner's explicit instruction, `main` was treated as the only
> reliable baseline; `AFF_R03_PREFLIGHT.md` is a fresh verification audit
> written from the real code rather than a reconstruction of missing
> files. The two genuine R02 artifacts (`AFF_R02_BLUEPRINT.md`,
> `aff-r02-prototype.html`) were supplied directly by the owner mid-session
> and committed as reference documentation only — never copied into
> production code.

---

## 1. Commits (20, oldest first)

| SHA | Phase | Summary |
|---|---|---|
| `31db915` | 0 | Preflight audit confirming the real baseline state |
| `edea523` | 1 | Design system: violet/ink/lavender tokens, 2-font system, UI primitives |
| `957169b` | 2 | Public site rebuilt: 4-door home, `/score`, `/mentor`, expanded `/terms` |
| `fe4e580` | 4 | Drizzle/Postgres schema, Better Auth, RBAC, `/admin` scaffold |
| `db8310b` | — | R02 reference artifacts (blueprint + prototype HTML), docs only |
| `8c4bc44` | 3 | Founder Dashboard: coaching-first IA per R02 blueprint |
| `8d64a62` | 6 | AFF Mentor booking workflow (Pack→Objectif→Créneau→Paiement) |
| `2987e0f` | 7 | CinetPay/Stripe gateways, idempotent webhooks, entitlement tests |
| `f632e11` | 8 | Real Privacy Policy, cookie disclosure, checkout consent |
| `69178f0` | 9 | QA fixes: "AFF Readiness"→"AFF Score" rename (primary surface), `/admin` double guard |
| `81b13e7` | — | First version of this report |
| `5ac655c` | — | Finished the "AFF Readiness"→"AFF Score" rename (secondary surfaces: Roadmap, Tasks, Analytics, Experts, Help, Financials/Data Room disclaimers) |
| `944523e` | — | Production fail-fast: refuse to boot on a missing/unreachable Postgres when `NODE_ENV=production`; `/api/health/db` |
| `46e0a69` | — | Real Drizzle migrations verified against a genuinely fresh database, `pnpm db:seed` (schema smoke test), `AFF_R03_DB_OPERATIONS.md` |
| `5ff56c6` | — | Real Resend transactional email (demo-fallback gateway, FR/EN templates), wired to password reset + payment/booking confirmation |
| `dfe74da` | — | **Fixed a real pre-existing bug:** `/sign-in` had no submit handler at all — wired a real client-side sign-in, plus forgot/reset-password pages |
| `7a54678` | 5 | Real Super Admin console content (today-queue, KPIs, funnel, activity feed, candidate list + detail) |
| `8c147ef` | — | Real Playwright E2E suite (3 critical paths, 2 viewports) — found and fixed a real mobile overflow bug in the admin console |
| `668dde7` | — | Regenerated this report to match actual HEAD (previous version was stale per owner's own catch) |
| `3eb1e68` | — | **Strategy pivot work:** fail-closed `canAcceptRealPayments()` guard — no demo payment can ever be reached as a real public checkout once `NODE_ENV=production` without real credentials; `/mentor` catalog badges every bookable pack "Bientôt disponible" in that state |
| `a852b82` | — | `AFF_PRODUCTION_DEPLOY.md` (Coolify procedure, env vars, deploy order, rollback, smoke tests, final classification); fixed a real gap found while writing it — `.env.example` had never actually been committed (blanket `.env*` gitignore rule silently excluded it all session) |

~108 files changed across the branch (exact diffstat grows slightly with the last two commits above; not re-run as a single number to avoid re-stating the earlier count incorrectly).

---

## 2. Pages modified or added

**Public:** home (`/`), `/score`, `/mentor` (4-door primary + 13-pack secondary catalog), `/mentor/book/[code]` + `/mentor/book/confirmation/[bookingId]` + `/mentor/book/demo-checkout/[bookingId]`, `/terms` (27-section CGVU), `/privacy` (13-section policy), `/sign-in` (now a real, working form), `/forgot-password`, `/reset-password` (new).

**Founder dashboard:** `/dashboard` (full IA rework), `/dashboard/readiness` + `/dashboard/readiness/assessment` (renamed to AFF Score throughout, guided-steps autosave). Every other dashboard route (Roadmap, Pitch Lab, Financials, Data Room, Experts, Investors, etc.) is unchanged in content, only repositioned under the sidebar's collapsible "Outils avancés" group.

**Admin:** `/admin` (real console content: today-queue, KPIs, funnel, activity feed, candidate list), `/admin/candidates/[id]` (new, full candidate detail).

**API:** `/api/payments/[provider]/webhook`, `/api/health/db` (new), `/api/auth/[...all]` (pre-existing).

---

## 3. Architecture

- **Stack (confirmed unchanged from audit):** Next.js 16.3.6 (App Router), React 19.2.8, TypeScript, Tailwind CSS v4, next-intl (fr/en), Vitest 5, Playwright 1.66 (E2E), pnpm, Node 22.
- **Design system:** `app/globals.css` tokens (`--aff-*`), `lib/fonts.ts` (Plus Jakarta Sans + DM Serif Display), `components/ui/*` primitives. Documented in `AFF_R03_DESIGN_SYSTEM.md`, including two real Tailwind v4 cascade bugs found and fixed during this project (unlayered CSS beating `@layer`; utility scan-order non-determinism when overriding a component's own base classes via an extra `className`).
- **Momentum engine** (`lib/services/momentum.ts`): qualitative only (`paused`/`starting`/`steady`/`strong`), computed from 7-day activity + completed-task counts — never a `/100` score, per mission doctrine.
- **"AFF Lab" dashboard KPI:** not a fabricated feature — a UI re-skin of the real Readiness Engine questionnaire (`lib/readiness/questions.ts`), shown as "exercises answered / applicable".
- **Mentor catalog** (`lib/mentor/catalog.ts`): single source of truth for all 13 entitlement codes' prices (FCFA) and internal mentor-time budgets (mission §25), consumed by the public `/mentor` page, the booking Server Actions, and transactional email (`MENTOR_PACK_NAMES`) — price shown to the founder and price charged by the payment gateway are the same number, by construction.

---

## 4. Database schema (`db/schema.ts`, Drizzle ORM)

Unchanged in shape from Phase 4; no migration was ever altered destructively. Tables: Better Auth's own (`user`, `session`, `account`, `verification`) plus AFF's (`user_role` incl. `super_admin`, `startup`, `startup_membership`, `entitlement`, `payment`, `booking`, `audit_log`). Key structural guarantees:
- `entitlement_user_code_unique` index on `(userId, code)` — the DB itself refuses a duplicate entitlement grant.
- `payment_provider_ref_unique` index on `(provider, providerRef)` — the DB itself refuses a duplicate payment record for the same provider transaction.
- `payment.status` and `booking.status` are separate columns on separate tables — never merged into one field, verified by test.

**Migrations are real and verified, not just generated.** `db/migrations/0000_fresh_post.sql` was applied with `pnpm db:migrate` to a genuinely fresh, empty Postgres database (`aff_migrate_test`) this session, confirmed via `\dt` showing all 11 tables, then the test database was dropped. `pnpm db:seed` is a post-migration schema smoke test (not a traditional seed — there is no required or sensitive seed data; entitlement codes and pricing are code constants) and was run against the long-lived local dev database used throughout this session, correctly reporting its real row counts.

**Production fail-fast (new):** with `NODE_ENV=production`, `instrumentation.ts` + `db/client.ts`'s `assertProductionDatabaseReady()` refuse to let the server process start at all if `DATABASE_URL` is unset or Postgres is unreachable — the app can never silently fall back to in-memory demo data in production. `GET /api/health/db` gives the same signal after boot for ongoing ops monitoring.

**Important, honestly-scoped limitation, unchanged since the first version of this report:** AFF Score/Readiness, Digital Twin, Roadmap and Lab progress have **no Postgres table** — those engines still run entirely on in-memory demo data regardless of `DATABASE_URL`. Only auth, roles, startups, entitlements, payments, bookings and the audit log are real, persisted tables. The Super Admin candidate detail page (§8 below) says this explicitly rather than fabricating a number.

---

## 5. Auth / RBAC

Better Auth + Drizzle adapter, demo-session fallback when no DB is configured (`lib/auth/session.ts`). `PlatformRole` = `founder | expert | investor | admin | super_admin`.

**A real, previously-undiscovered bug, found and fixed this pass:** `/sign-in` had no submit handler at all (`type="button"`, no `onClick`, no form `action`) — a pure visual mock. The backend (Better Auth + Postgres + RBAC) was fully wired, but nobody could ever actually log in through the UI. This was found while trying to screenshot the Super Admin console for QA, not by code review. Fixed with `lib/auth/client.ts` (Better Auth's React client) wired into a real `SignInForm`, plus `ForgotPasswordForm`/`ResetPasswordForm` completing the loop Resend's password-reset email already pointed to. Verified end-to-end with Playwright against the real local Postgres instance: created a fresh `super_admin` via `pnpm admin:create`, signed in through the real form, confirmed redirect and a real session cookie.

`lib/auth/rbac.test.ts` covers `isSuperAdmin`/`assertSuperAdmin` against every role combination. `/admin`'s double guard (layout + page-level `assertSuperAdmin()`) is real and tested — a founder account gets a genuine HTTP 404 on `/admin`, confirmed by both a Vitest unit test and a Playwright E2E assertion on the actual response status.

---

## 6. AFF Mentor booking workflow (Phase 6)

Full Pack → Objectif → Créneau → Paiement → Confirmation → Préparation automatique flow (mission §24):
- 2-step guided wizard (`components/mentor/BookingWizard.tsx`): objective, then slot + price/time-budget summary + a real consent line linking to `/terms` and `/privacy`.
- Public `/mentor` keeps the 4-door primary presentation (mission §9) unchanged; the 13-pack catalog is explicitly the secondary "detailed view," each card deep-linking into its own booking flow.
- Server Actions (`lib/actions/bookings.ts`) re-check `getSession()` and booking ownership on every call — no bookingId is ever trusted as proof of ownership from the client (mission §29, IDOR), covered by both unit and E2E tests.

---

## 7. Payments / entitlements (Phase 7)

- **CinetPay** (`lib/payments/cinetpay.ts`) — primary, Mobile Money + cards, HMAC-SHA256 webhook signature verification.
- **Stripe** (`lib/payments/stripe.ts`) — secondary/international only, timestamp+v1 HMAC signature verification. Never blocks the CinetPay path.
- **No real credentials exist anywhere in this environment or this repo.** `isGatewayConfigured()` checks env var presence only; with none set, every checkout automatically uses a clearly-labeled demo gateway (`lib/payments/demo-gateway.ts`) that never fabricates a "succeeded" state — it routes through the exact same idempotent webhook core a real provider notification would. That bypass path is explicitly closed off the moment real credentials exist (`simulateDemoPaymentResultAction` refuses to run if `isGatewayConfigured()` is true, and also checks the caller's `providerRef` matches the owned payment's — a second, independent IDOR guard).
- **No client-only entitlement activation anywhere.** `grantEntitlement()` (`lib/services/entitlements.ts`) is the only write path into the entitlement table/store, called only from the server-side webhook-processing core (`lib/services/payment-webhook.ts`), which on a succeeded transition also sends a real payment + booking confirmation email (see §8) — wrapped so an email failure can never roll back the already-committed entitlement/booking state.
- **Idempotency proven by test at two levels:** `lib/services/entitlements.test.ts` and `lib/services/payment-webhook.test.ts` (double-grant prevention, retried-webhook no-op, cross-user leak checks, unknown-providerRef rejection, payment/booking status tracked separately, confirmation email sent exactly once), and `e2e/payment.spec.ts` (real browser run through booking → demo checkout → confirmation → page reload, confirming no duplicate side effects).

---

## 8. Email, Super Admin console

**Resend (transactional email) — now wired, not a gap.** `lib/email/*` follows the same demo-fallback gateway pattern as payments: a real Resend HTTP transport (raw fetch, no SDK dependency) used only when `RESEND_API_KEY`/`RESEND_FROM_EMAIL` are set, and a demo gateway that logs every would-be send instead of silently succeeding or dropping it. FR/EN templates exist for all 8 mission-required email types (signup, payment confirmation, booking confirmation, session reminder, report available, password reset, Super Admin password change, admin alert). Two real call sites are wired: Better Auth's `sendResetPassword` hook, and the payment webhook core (payment + booking confirmation on a succeeded transition). Session-reminder, report-available and signup-confirmation senders exist and are tested but have no caller yet — there is no reminder cron/job or onboarding-completion hook built in this phase to call them from.

**Super Admin console — now real, not a scaffold.** `/admin` shows real queries against `users`/`roles`/`startups`/`entitlements`/`payments`/`bookings`/`audit_log`: "À traiter aujourd'hui" (sessions to prep, reports to send, payments pending over an hour, candidates inactive over 7 days), KPIs, a simplified 5-stage funnel (clearly labeled as simplified against the R02 blueprint's fuller 11-step version, which would need product events — page views, step starts — this schema doesn't capture), a recent-activity feed, a candidate list, and `/admin/candidates/[id]` with roles, entitlements, bookings, payments and audited actions. `lib/services/admin.ts` has no demo-store fallback — the whole `/admin` section already 404s without a real `DATABASE_URL`, so every caller is guaranteed Postgres. Verified end-to-end: created a fresh `super_admin`, signed in through the real sign-in form, and screenshotted the live console and candidate detail page with real data at 1440px and 390px.

---

## 9. Security

- Server-side-only entitlement/payment confirmation (above).
- IDOR tests on booking ownership (`lib/actions/bookings.test.ts`, plus `e2e/admin.spec.ts`'s role-control assertion).
- RBAC matrix tests (`lib/auth/rbac.test.ts`), `/admin` double guard, now with a genuinely working login path to actually reach it.
- Production fail-fast on a missing/unreachable database (§4) — the app can never silently run on fake data in production.
- No secrets committed: `.env*` gitignored, heuristic secret scan (`sk_live`, `sk_test`, `AIza...`, PEM private key headers, Slack tokens) across the whole repo re-run at the end of this pass, found nothing.
- **Repository check (mission §31), re-verified at the end of this pass:** `AfricaFoundersFactory/AFF` is currently a **public** GitHub repository (confirmed via `gh api`). Branch protection on `main` could not be read (403 from this session's GitHub access — needs org admin). No `.github/workflows` exist (no CI configured). No collaborator list could be read (same 403). **These are flagged for the owner to review manually — no repository setting was changed.**
- **GitHub push is blocked** for this session (403 from two separate integration checks). Every commit stays local; a full standalone bundle (`main` + branch, clone-tested) and a patch series were generated and delivered as a backup, refreshed after this final round of work.

---

## 10. Tests / lint / typecheck / build / E2E

All of the below re-verified at the end of this pass, not only claimed from earlier in the session.

| | |
|---|---|
| Unit/integration test files | 72 (71 run + 1 that self-skips without `DATABASE_URL`) |
| Unit/integration tests | 435 (432 passed, 3 skipped without a real DB) |
| E2E specs | 5, across 2 viewports (desktop 1440px, mobile 390px) = 10 runs, **10/10 passing** against real local Postgres |
| Routes generated (`next build`) | 54 route groups |
| Lint | clean |
| Typecheck (`tsc --noEmit`) | clean |
| Production build | clean |

New test coverage added this pass beyond the first report: `db/client.test.ts` (production fail-fast), `lib/services/admin.test.ts` (self-skipping, Postgres-only), `lib/email/send.test.ts`, an email-sending assertion added to `payment-webhook.test.ts`, and the entire `e2e/` suite (`founder.spec.ts`, `payment.spec.ts`, `admin.spec.ts`).

**The E2E suite found a real bug**, not just confirmed existing behavior: running the mobile Playwright project surfaced a 4px horizontal overflow on the admin console (flex rows with no `min-w-0` on their growing child) — fixed with `min-w-0`/`truncate` on the growing side and `shrink-0` on the fixed side, re-verified at 0px overflow on both the automated check and a fresh screenshot.

---

## 11. Screenshots

Captured across the full session (desktop 1440px, mobile 390px, zero horizontal overflow confirmed on every route checked, including after the mobile fix above):

- Public home (desktop + mobile)
- `/mentor` (4 doors + full catalog)
- `/score`
- Founder dashboard (desktop + mobile) — Momentum/AFF Score/AFF Lab/Plan 30 jours KPI row, "Ma prochaine étape"
- Guided step (`/dashboard/readiness/assessment`) — autosave, time estimate, discreet Mentor access
- AFF Score detail (`/dashboard/readiness`) — renamed, dimension breakdown
- Booking flow end-to-end: catalog → step 1 (objective) → step 2 (slot + consent) → demo checkout → confirmation
- `/privacy`
- **`/admin` — now with real data** (today-queue, KPIs, funnel, activity, candidate list) at 1440px and 390px, reached through a real sign-in, not a 404
- **`/admin/candidates/[id]`** — real candidate detail with roles, entitlements, bookings, payments, audit trail, and an honest "not connected to Postgres yet" note where AFF Score/Lab data would go

Screenshots live in this session's scratchpad (not committed to the repo) and were sent to the owner over the course of the session.

---

## 12. Limitations and known gaps (re-assessed, end of this pass)

1. **"Readiness" naming — now complete** for every founder-facing generic reference to the main engine (Roadmap, Tasks, Analytics, Experts, Help, Financials/Data Room disclaimers all now say "AFF Score"). Deliberately **still** says "Readiness" where it means something genuinely different: "Pitch Readiness" (a distinct pitch-quality sub-score) and "Data Room Readiness" (document completeness) — both explicitly disclaimed in their own copy as unrelated to the main AFF Score, and the Readiness Engine's internal dimension/criteria vocabulary inside the advanced "Outils avancés" view, which the mission explicitly allows to keep its own terms.
2. **Resend email is wired for 2 of 8 flows** (password reset, payment/booking confirmation). Session reminders, report-available notices and a signup-confirmation send all exist and are tested but have no trigger — there is no reminder cron/job or onboarding-completion hook in this phase to call them from. **By the owner's pivot decision, this is explicitly non-blocking for V1 launch**: without Resend configured, every email that would have been sent is logged server-side instead of silently claiming success, and no founder-facing flow is interrupted by its absence (see `AFF_PRODUCTION_DEPLOY.md` §4).
3. **Super Admin console is real**, covering everything the current schema can support. It cannot show AFF Score/Lab/Roadmap data per candidate because those engines have no Postgres table (see §4) — this is stated explicitly in the UI rather than faked.
4. **No persistent production Postgres is provisioned by this work** — migrations and the seed/verify script were run and verified against a real local instance this session, but no managed Postgres (Coolify or otherwise) exists yet for an actual deploy.
5. **E2E suite exists and passes but has real scope limits:** there is no public self-serve signup form in this phase (`/join` is a lead-capture form, not account creation) — `e2e/helpers.ts` creates test accounts via Better Auth's API directly, same path `pnpm admin:create` uses, not a page a founder would click through. The admin-only E2E assertions skip (not fail) without a pre-created `ADMIN_E2E_EMAIL`/`PASSWORD`, since there is deliberately no way to self-escalate to `super_admin` from a test. CI in this phase has no Postgres service, so the E2E suite runs locally/manually, not as part of the automated gate.
6. **GitHub push remains blocked** (403, two independent integration checks, re-confirmed at the end of this pass). An org admin needs to install/authorize the Claude GitHub App for this organization before the branch can be pushed; a refreshed bundle + patch backup covers the gap.
7. **Repository is public**, branch protection and collaborators still cannot be read from this session (re-checked, same 403) — flagged for the owner's manual review (§9).
8. **Legal placeholders remain intentionally unfilled**: RCCM, legal address, tax ID, phone, and the data-controller/privacy contact email are all explicit `[Donnée administrative à compléter par le propriétaire]` placeholders in `/terms` and `/privacy` — never invented, per mission's explicit prohibition. **By the owner's pivot decision, this does not block V1 launch**; the exact field list to send back is in `AFF_PRODUCTION_DEPLOY.md` §9.
9. **TOTP/2FA for `super_admin` is not implemented.** By the owner's pivot decision, this does **not** block V1 launch provided `super_admin` access stays strictly private (confirmed: no code path lets any account self-escalate to `super_admin`). Documented as a **P0 post-deploy** item (`AFF_PRODUCTION_DEPLOY.md` §8).
10. **No real payment credentials (CinetPay/Stripe) exist**, by mission prohibition on this session creating any. As of commit `3eb1e68`, this is now a deliberate, tested, fail-closed state rather than an open gap: in production without credentials, no founder can reach a real or demo checkout — the catalog shows "Bientôt disponible" and the booking page shows a contact-us card instead. Flipping real payments on later requires only setting the credential env vars, no code change.

---

## 13. READY_FOR_STAGING / READY_FOR_PRODUCTION (superseded — see note below)

> **This section reflects the stricter, pre-pivot gate.** It is kept for its accurate
> per-item detail, not because it is still the operative verdict — see
> `AFF_PRODUCTION_DEPLOY.md` §12 for the current, owner-directed classification
> (`PRODUCTION_V1_DEPLOYABLE = YES`), which deliberately treats real payments, real
> email, TOTP and legal placeholders as non-blocking per the owner's explicit pivot
> instruction, and blocks only on what would actually prevent the app from starting.

### READY_FOR_STAGING = **YES, with conditions**

What blocks it until done:
- Provision a real staging Postgres instance and run `pnpm db:migrate` against it (migration itself is verified working — §4).
- Set `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL` for that environment.
- Resolve the GitHub push block so the branch can actually be deployed from (currently local-only; the bundle/patch backup is not a deploy artifact — Coolify can instead deploy directly from the bundle, see `AFF_PRODUCTION_DEPLOY.md` §8).
- Nothing else in this branch is known to block a staging deploy: auth, RBAC, booking, payments (demo gateway only, no real credentials — fine for staging), admin console, and the production fail-fast guard are all real and tested.

### READY_FOR_PRODUCTION (pre-pivot gate) = **NO** — superseded by `PRODUCTION_V1_DEPLOYABLE = YES`

What this stricter gate required, and how the pivot resolves each:
- No real CinetPay or Stripe credentials — **now explicitly non-blocking**: the fail-closed guard (commit `3eb1e68`) makes this safe to launch without, not merely tolerated.
- Resend only wired for 2 of 8 flows — **now explicitly non-blocking**: every email fails cleanly (logged, never faked) rather than breaking a flow.
- TOTP/2FA for `super_admin` not implemented — **now explicitly non-blocking**, conditioned on `super_admin` access staying private; documented as P0 post-deploy.
- Legal placeholders unfilled — **now explicitly non-blocking** for the V1 launch itself; exact fields to collect are listed in `AFF_PRODUCTION_DEPLOY.md` §9.
- Repository visibility (public) and branch protection unverified — **still an open item**, unrelated to the app's ability to run; flagged for the owner's manual GitHub review, not a deploy blocker.
- No managed/persistent production Postgres exists yet — **still a genuine prerequisite** (§1 of `AFF_PRODUCTION_DEPLOY.md`), but this is infrastructure provisioning, not a code gap.
- GitHub push blocked — **not a blocker for deploying from the bundle**; still needed eventually to get the branch into GitHub itself, tracked separately.

**Net effect:** every item that made this section say NO was either (a) turned into a
verified, tested non-blocking safe-degradation (payments, email) or (b) explicitly
waived by the owner's own risk tolerance (TOTP, legal placeholders) or (c) is pure
infrastructure provisioning that any deploy needs regardless of code state (Postgres).
None of them prevent the application from starting or expose an obvious critical risk —
hence `AFF_PRODUCTION_DEPLOY.md`'s `PRODUCTION_V1_DEPLOYABLE = YES`.

---

## 14. Manual actions remaining for the owner

**To actually deploy V1 (see `AFF_PRODUCTION_DEPLOY.md` for the full procedure):**
- Provision a real, persistent Postgres instance (Coolify-managed, with a volume) and run `pnpm db:migrate` against it once, before first boot.
- Set the 3 required env vars (`DATABASE_URL`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`) plus a domain + HTTPS.
- Create the first real `super_admin` via `pnpm admin:create` with the owner's real email — never a placeholder.

**Not blocking V1, but to do soon after:**
- Enable TOTP/2FA for `super_admin` accounts — **P0 post-deploy**, conditioned today on `super_admin` access staying strictly private.
- Supply the real legal identity fields (RCCM, address, tax ID, phone, legal/privacy contact email) — exact list in `AFF_PRODUCTION_DEPLOY.md` §9 — to replace the explicit placeholders in `/terms` and `/privacy`.
- When ready to accept real payments: provide CinetPay (priority) and/or Stripe credentials — no code change needed, the guard activates automatically once the env vars are set.
- Provide a Resend API key + sender domain when ready for real transactional email; until then every email is logged, never faked.
- Wire the reminder/report-available email triggers to a real job or event once the owner decides where sessions get marked "completed" / reports get attached.

**Housekeeping, not launch-blocking:**
- Authorize/install the Claude GitHub App (or otherwise restore push access) so this branch can be pushed and a PR opened against `main`. Until then, Coolify can deploy directly from the bundle (`aff-r03-commercial-redesign-full.bundle`).
- Review the repository's public visibility, branch protection, and collaborator list directly in GitHub settings.
- Review and approve before any production deploy: nothing in this branch has been deployed, `main` has not been touched, and no destructive migration exists anywhere in this history.

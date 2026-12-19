# AFF-R03 — Implementation Report

**Branch:** `feat/aff-r03-commercial-redesign`
**Baseline SHA:** `87842b9e36d6092ccd59a35a32625f0b6cc66586` (`main`)
**Final SHA:** `69178f0c4acc753383bc5eb9055e01fba0a3b7f6`
**`main` status:** untouched — never checked out for writing, never merged into. All 10 commits below are local to the feature branch.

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

## 1. Commits (10, oldest first)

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
| `69178f0` | 9 | QA fixes: "AFF Readiness"→"AFF Score" rename, `/admin` double guard |

66 files changed, +5877 / −578 lines across the branch.

---

## 2. Pages modified or added

**Public:** home (`/`), `/score`, `/mentor` (4-door primary + 13-pack secondary catalog), `/mentor/book/[code]` + `/mentor/book/confirmation/[bookingId]` + `/mentor/book/demo-checkout/[bookingId]`, `/terms` (27-section CGVU), `/privacy` (13-section policy), `/sign-in` (visual only, pre-existing).

**Founder dashboard:** `/dashboard` (full IA rework), `/dashboard/readiness` + `/dashboard/readiness/assessment` (renamed to AFF Score, guided-steps autosave). Every other dashboard route (Roadmap, Pitch Lab, Financials, Data Room, Experts, Investors, etc.) is unchanged in content, only repositioned under the sidebar's collapsible "Outils avancés" group.

**Admin:** `/admin` scaffold + its second (page-level) guard. Full console content (KPIs, funnel, candidate detail) remains Phase 5 scope, not built.

**API:** `/api/payments/[provider]/webhook` (new), `/api/auth/[...all]` (pre-existing).

---

## 3. Architecture

- **Stack (confirmed unchanged from audit):** Next.js 16.3.6 (App Router), React 19.2.8, TypeScript, Tailwind CSS v4, next-intl (fr/en), Vitest 5, pnpm, Node 22.
- **Design system:** `app/globals.css` tokens (`--aff-*`), `lib/fonts.ts` (Plus Jakarta Sans + DM Serif Display), `components/ui/*` primitives (Button, Card, StatusPill/MomentumPill, ProgressMeter, Stat, PricingCard). Documented in `AFF_R03_DESIGN_SYSTEM.md`, including two real Tailwind v4 cascade bugs found and fixed (unlayered CSS beating `@layer`; utility scan-order non-determinism when overriding a component's own base classes via an extra `className`).
- **Momentum engine** (`lib/services/momentum.ts`): qualitative only (`paused`/`starting`/`steady`/`strong`), computed from 7-day activity + completed-task counts — never a `/100` score, per mission doctrine.
- **"AFF Lab" dashboard KPI:** not a fabricated feature — a UI re-skin of the real Readiness Engine questionnaire (`lib/readiness/questions.ts`), shown as "exercises answered / applicable".
- **Mentor catalog** (`lib/mentor/catalog.ts`): single source of truth for all 13 entitlement codes' prices (FCFA) and internal mentor-time budgets (mission §25), consumed by both the public `/mentor` page and the booking Server Actions — price shown to the founder and price charged by the payment gateway are the same number, by construction.

---

## 4. Database schema (`db/schema.ts`, Drizzle ORM)

Unchanged from Phase 4 except for reads/writes added by the new services — no migration was altered destructively. Tables: Better Auth's own (`user`, `session`, `account`, `verification`) plus AFF's (`user_role` incl. `super_admin`, `startup`, `startup_membership`, `entitlement`, `payment`, `booking`, `audit_log`). Key structural guarantees:
- `entitlement_user_code_unique` index on `(userId, code)` — the DB itself refuses a duplicate entitlement grant.
- `payment_provider_ref_unique` index on `(provider, providerRef)` — the DB itself refuses a duplicate payment record for the same provider transaction.
- `payment.status` and `booking.status` are separate columns on separate tables — never merged into one field, verified by test.

No real Postgres instance is provisioned for this branch's working state; `lib/db/client.ts`'s `isDatabaseConfigured()` branch means every service in this report runs against an in-memory demo store identically in shape to the real queries, so switching this on later requires no application-code change — only `DATABASE_URL`.

---

## 5. Auth / RBAC

Better Auth + Drizzle adapter, demo-session fallback when no DB is configured (`lib/auth/session.ts`) — unchanged from Phase 4. `PlatformRole` = `founder | expert | investor | admin | super_admin`.

**New this pass:** `lib/auth/rbac.test.ts` — the role matrix had zero test coverage before Phase 9; now covers `isSuperAdmin`/`assertSuperAdmin` against every role combination, including the "holds several roles but not super_admin" case.

**Fixed this pass:** `/admin`'s own code comment admitted a second page-level `assertSuperAdmin()` check was "meant to be called again" but never was — only the layout's single guard existed. `app/[locale]/admin/page.tsx` now re-fetches the session and asserts independently, so a future parallel/intercepted route under `/admin` can't silently bypass the layout.

---

## 6. AFF Mentor booking workflow (Phase 6)

Full Pack → Objectif → Créneau → Paiement → Confirmation → Préparation automatique flow (mission §24):
- 2-step guided wizard (`components/mentor/BookingWizard.tsx`): objective, then slot + price/time-budget summary + a real consent line linking to `/terms` and `/privacy`.
- Public `/mentor` keeps the 4-door primary presentation (mission §9) unchanged; the 13-pack catalog is explicitly the secondary "detailed view," each card deep-linking into its own booking flow instead of a dead `/join` link.
- Server Actions (`lib/actions/bookings.ts`) re-check `getSession()` and booking ownership on every call — no bookingId is ever trusted as proof of ownership from the client (mission §29, IDOR).

---

## 7. Payments / entitlements (Phase 7)

- **CinetPay** (`lib/payments/cinetpay.ts`) — primary, Mobile Money + cards, HMAC-SHA256 webhook signature verification.
- **Stripe** (`lib/payments/stripe.ts`) — secondary/international only, timestamp+v1 HMAC signature verification. Never blocks the CinetPay path.
- **No real credentials exist anywhere in this environment or this repo.** `isGatewayConfigured()` checks env var presence only; with none set (true here and in any fresh checkout), every checkout automatically uses a clearly-labeled demo gateway (`lib/payments/demo-gateway.ts`) that never fabricates a "succeeded" state — it routes through the exact same idempotent webhook core a real provider notification would, and that path is explicitly closed off the moment real credentials exist (`simulateDemoPaymentResultAction` refuses to run if `isGatewayConfigured()` is true).
- **No client-only entitlement activation anywhere.** `grantEntitlement()` (`lib/services/entitlements.ts`) is the only write path into the entitlement table/store, called only from the server-side webhook-processing core (`lib/services/payment-webhook.ts`).
- **Idempotency proven by test, not just asserted:** `lib/services/entitlements.test.ts`, `lib/services/payment-webhook.test.ts` — double-grant prevention, retried-webhook no-op, cross-user leak checks, unknown-providerRef rejection, payment/booking status tracked separately.

---

## 8. Email, Super Admin console

- **Resend (transactional email):** not wired. `.env.example` reserves `RESEND_API_KEY`; no send path exists yet. Booking confirmations currently show on-screen only.
- **Super Admin console:** `/admin` scaffold (double guard, `force-dynamic`, `robots: noindex`) and `pnpm admin:create` (Phase 4) exist; the "À traiter aujourd'hui" / KPIs / funnel / candidate-detail content from mission §20 is still Phase 5 scope, not built this pass.

---

## 9. Security

- Server-side-only entitlement/payment confirmation (above).
- IDOR tests on booking ownership (`lib/actions/bookings.test.ts`).
- RBAC matrix tests (`lib/auth/rbac.test.ts`), `/admin` double guard.
- No secrets committed: `.env*` gitignored, heuristic secret scan (`sk_live`, `AIza...`, PEM private keys) across the whole repo found nothing.
- **Repository check (mission §31):** `AfricaFoundersFactory/AFF` is currently a **public** GitHub repository (confirmed via `gh api`). Branch protection on `main` could not be read (403 from this session's GitHub access — needs org admin). No `.github/workflows` exist (no CI configured). No collaborator list could be read (same 403). **These are flagged for the owner to review manually — no repository setting was changed.**
- **GitHub push is blocked** for this session (403 from two separate integration checks across the session). Every commit stays local; a full standalone bundle (`main` + branch, clone-tested) and a patch series were generated and delivered as a backup, refreshed after each phase.

---

## 10. Tests / lint / typecheck / build

426/426 tests passing (407 baseline + 19 new), lint clean, typecheck clean, production build clean — reverified after every phase's commit, not only at the end.

| | |
|---|---|
| Test files | 69 |
| Tests | 426 |
| New this branch | 19 (bookings IDOR, entitlement idempotency, webhook idempotency, RBAC matrix) |
| Routes generated | 105 (`next build`) |

---

## 11. Screenshots

Captured this session (desktop 1440px, mobile 390px, zero horizontal overflow confirmed on every route checked):

- Public home (desktop + mobile)
- `/mentor` (4 doors + full catalog)
- `/score`
- Founder dashboard (desktop + mobile) — Momentum/AFF Score/AFF Lab/Plan 30 jours KPI row, "Ma prochaine étape"
- Guided step (`/dashboard/readiness/assessment`) — autosave, time estimate, discreet Mentor access
- AFF Score detail (`/dashboard/readiness`) — renamed, dimension breakdown
- Booking flow end-to-end: catalog → step 1 (objective) → step 2 (slot + consent) → demo checkout → confirmation
- `/privacy`
- `/admin` — confirmed 404 (no database configured; by design, not a bug)

Screenshots live in this session's scratchpad (not committed to the repo, consistent with the rest of this branch's verification artifacts) and were sent to the owner directly over the course of the session.

---

## 12. Limitations and known gaps

1. **"Readiness" naming — partial.** The primary, highest-visibility surface (dashboard nav, AFF Score page title/eyebrow/empty-states/assessment flow, KPI tile) now says "AFF Score" throughout, fixed in Phase 9. Several **secondary** occurrences still say "Readiness": Roadmap source labels (`sourceLabels.READINESS_GAP`, "Readiness dimension/criterion"), Analytics metric labels, the Investor "intro-readiness checklist", and the Help category list. "Pitch Readiness" and "Data Room Readiness" were deliberately left alone — they are distinct sub-concepts (pitch-quality score; document completeness), not the main engine. A full pass renaming every remaining instance was judged lower-value than the surfaces fixed and is a clean, well-scoped follow-up (grep `grep -rn "eadiness" messages/*.json` to find them all).
2. **Email (Resend) is not wired.** No transactional email sends anywhere yet — booking confirmations are on-screen only.
3. **Super Admin console content (Phase 5 scope) is not built** beyond the access-guarded scaffold — no "À traiter aujourd'hui", KPIs, funnel, or candidate detail view.
4. **No real Postgres instance is provisioned.** Every service runs against in-memory demo stores; switching this on is a `DATABASE_URL` + migration run, no code change, but has not itself been exercised against a persistent, real database in this session beyond the throwaway instance used to verify Phase 4's auth wiring (torn down afterward).
5. **No E2E browser-automation suite was added to the repo.** Playwright is pre-installed in this environment but not a project dependency; the flows mission §30 asks for (Founder signup→booking; Payment→webhook→idempotency→entitlement; Admin login→...) were verified by hand this session (screenshots above) and, at the service layer, by the new Vitest suites — which exercise the identical code path the real DB-backed flow uses. Adding `@playwright/test` as a real project dependency with committed specs is a reasonable next step if the owner wants CI-enforced E2E.
6. **GitHub push remains blocked** (403, two independent integration checks). An org admin needs to install/authorize the Claude GitHub App for this organization before the branch can be pushed; a bundle + patch backup covers the gap in the meantime.
7. **Repository is public**, branch protection and collaborators could not be read from this session — flagged for the owner's manual review (§9 above).
8. **Legal placeholders remain intentionally unfilled**: RCCM, legal address, tax ID, phone, and the data-controller/privacy contact email are all explicit `[Donnée administrative à compléter par le propriétaire]` placeholders in `/terms` and `/privacy` — never invented, per mission's explicit prohibition.

---

## 13. Manual actions remaining for the owner

- Authorize/install the Claude GitHub App (or otherwise restore push access) so this branch can be pushed and a PR opened against `main`.
- Review the repository's public visibility, branch protection, and collaborator list directly in GitHub settings.
- Supply the real legal identity fields (RCCM, address, tax ID, phone, legal/privacy contact email) to replace the explicit placeholders in `/terms` and `/privacy`.
- Decide on and provision: a real Postgres instance (Coolify/owner's infra), Resend API key, and — when ready to accept real payments — CinetPay and/or Stripe credentials (test mode first).
- Review and approve before any production deploy: nothing in this branch has been deployed, `main` has not been touched, and no destructive migration exists anywhere in this history.

# AFF R03 — Preflight Audit

## 0. Context correction

The mission brief (AFF-R03) refers to prior branches `audit/aff-r01-87842b9` and
`design/aff-r02-coaching-ux`, and to documents `AFF_R01_*.md`, `AFF_R02_BLUEPRINT.md`
and `aff-r02-prototype.html` produced by a prior agent ("Antigravity").

**None of this exists in the `AfricaFoundersFactory/AFF` GitHub repository.**
`gh api repos/AfricaFoundersFactory/AFF/branches` returns only `main`, and `main`'s
HEAD is exactly the SHA the mission calls the baseline
(`87842b9e36d6092ccd59a35a32625f0b6cc66586`). No R01 report files and no R02
blueprint/prototype exist on disk or in git history.

Per the owner's instruction, this repo's `main` SHA is treated as the sole
trustworthy baseline. The owner will supply `AFF_R02_BLUEPRINT.md` and
`aff-r02-prototype.html` directly; they will be added as reference docs (not
production code) once received. This preflight instead re-verifies the baseline
directly from the real code.

- Branch created: `feat/aff-r03-commercial-redesign`
- Branched from: `main` @ `87842b9e36d6092ccd59a35a32625f0b6cc66586`

## 1. Toolchain / quality gates (re-verified, not assumed)

| Check | Result |
|---|---|
| `pnpm install` | OK (412 packages) |
| `pnpm test` (vitest) | **65/65 test files, 407/407 tests PASS** |
| `pnpm exec tsc --noEmit` | PASS, 0 errors |
| `pnpm run lint` (ESLint 9) | PASS, 0 issues |
| `pnpm run build` | PASS — 42 route groups, matches "99/99 routes" claim once `/fr` + `/en` + dynamic params are expanded |

Stack confirmed exactly as described: Next.js 16.3.6, React 19.2.8, TypeScript,
Tailwind v4, next-intl 4.14.7, Vitest 5, pnpm 10.23, Node 22. No Prisma, no
Postgres, no Better Auth, no Stripe, no CinetPay, no Resend — zero references
anywhere in the codebase (grep-verified).

## 2. Business engines — real vs. missing

| Element (mission terminology) | Exists in code? | Key files | Plan |
|---|---|---|---|
| **AFF Score / Readiness Engine** | **Yes, substantial.** Dimensions, evaluators, weights, confidence, evidence, interpretation all implemented with tests. | `lib/readiness/{framework,evaluators,weights,confidence,evidence,interpretation,questions,scoring}.ts`, `lib/services/readiness.ts`, `lib/actions/readiness.ts`, `app/[locale]/dashboard/readiness/**` | **Reuse** the engine as-is. Rename only the founder-facing label to "AFF Score"; keep internal name/exports as Readiness. |
| **Digital Twin / Profil projet** | **Yes.** `lib/services/digital-twin.ts` + `types/digital-twin.ts`, backed by in-memory demo seed (`lib/demo/digital-twin.ts`), action wrapper `lib/actions/digital-twin.ts`, UI under `app/[locale]/dashboard/startup/**`. | same | **Reuse** data model. **Modify** UI copy/labels: never show "Digital Twin" to founders; use "Votre projet" / "Profil projet". |
| **Roadmap / Tasks** | **Yes.** Generator, prioritization, dependencies, progress, reassessment, all tested. Separate `lib/actions/tasks.ts` + `lib/services/tasks.ts`. | `lib/roadmap/*`, `lib/services/{roadmap,tasks}.ts`, `app/[locale]/dashboard/{roadmap,tasks}/**` | **Reuse** logic. **Modify** UI toward "prochaines actions / 3 priorités / plan 30 jours" framing per mission doctrine. |
| **Pitch Lab** | **Yes, extensive.** Checklist, readiness, practice structure, Q&A catalog/selector, prefill, section config — all tested. Live practice + review + editor + qna sub-routes exist. | `lib/pitch/*`, `lib/services/{pitch,pitch-practice,pitch-qna,pitch-review}.ts`, `app/[locale]/dashboard/pitch/**`, `app/[locale]/dashboard/pitch-live/**` | **Reuse.** **Modify**: move out of primary nav, surface contextually as advanced tool per mission §3. |
| **Financials** | **Yes.** Calculations, funding, signals, isolation/separation tests. | `lib/financials/*`, `lib/services/financials.ts`, `app/[locale]/dashboard/financials/**` | **Reuse.** **Modify**: remove from primary nav at launch per mission §3; keep reachable from advanced tools. |
| **Data Room** | **Yes.** Checklist + completion engine, plus sharing service (`data-room-shares`) with isolation tests. | `lib/data-room/*`, `lib/services/{data-room,data-room-shares}.ts`, `app/[locale]/dashboard/data-room/**` | **Reuse + reinforce.** Needs real storage (currently in-memory) and a 20-document cap for the "AFF Data Room Ready" product — **create** that limit/UX. |
| **Experts / Mentoring → AFF Mentor** | **Yes.** Matching, needs, taxonomy engines; `lib/services/mentoring.ts` separate from `lib/services/experts.ts`. | `lib/experts/*`, `lib/services/{experts,mentoring}.ts`, `app/[locale]/dashboard/experts/**` | **Reuse** matching logic. **Create**: booking workflow (pack → objective → slot → payment → confirmation → prep → session → compte-rendu → roadmap update), rebrand UI to "AFF Mentor". |
| **Investors / Community / Opportunities** | **Yes**, all three have dedicated services with isolation/metric-separation tests (`investor-shortlist`, `investor-interactions`, `introduction-requests`, `fundraising-pipeline`, `community-isolation`, `opportunities-isolation`). | `lib/investors/*`, `lib/services/{investors,community,opportunities,fundraising-pipeline,introduction-requests,investor-shortlist,investor-interactions}.ts` | **Reuse** code. **Modify**: de-prioritize in nav/IA for V1 commercial per mission §3, don't delete. |
| **Messages** | **Yes**, basic service with metric-separation test. | `lib/services/messages.ts`, `lib/actions/messages.ts`, `app/[locale]/dashboard/messages/**` | **Keep as-is**, no rebuild (mission §3 explicitly deprioritizes this). |
| **Auth** | **Demo only**, explicitly marked `TODO(AFF-AUTH)` in `lib/auth/session.ts`. `getSession()` always returns a hardcoded `demoUser`. `PlatformRole` = `founder \| expert \| investor \| admin` — **no `super_admin` role yet**. | `lib/auth/session.ts`, `types/domain.ts` | **Create**: Better Auth integration, real session, add `super_admin` role, route guards for `/admin`. |
| **Database / persistence** | **None.** Every service is backed by in-memory demo data (`lib/demo/*`) seeded at module load. No ORM, no migrations. | `lib/demo/*`, `lib/services/*` (each imports a `demo*` seed) | **Create**: PostgreSQL + ORM, migrations, backups. Services' function signatures can largely stay; swap in-memory arrays for DB-backed repositories behind the same interfaces. |
| **Payment** | **None.** No CinetPay/Stripe code or config anywhere. | — | **Create** from scratch: CinetPay primary, Stripe-compatible abstraction, webhook idempotency, entitlements activation. |
| **Email (transactional)** | **None.** No Resend integration. | — | **Create** from scratch. |
| **Admin / Super Admin** | **None.** No `/admin` route, no admin console, no `admin:create` script. | — | **Create** from scratch per mission §20–21. |
| **Entitlements** | **None.** No access-control/plan-gating layer beyond `PlatformRole`. | — | **Create** from scratch per mission §23. |
| **Design tokens / visual identity** | Current theme is green-accented (Tailwind v4 config, component classnames) — confirmed needs full replacement per mission §11–14. Will inventory exact token files in Phase 1. | `app/**/*.css`, Tailwind config, `components/**` | **Replace** entirely with new AFF R03 design system (violet/lavender/ink/warm-white palette, Sans+Serif pairing). |

## 3. Verdict

The code backing the mission's "moteurs métier à préserver" (readiness/score,
digital twin, roadmap/tasks, pitch lab, financials, data room, experts/mentoring,
investors/community/opportunities) **is real, tested, and matches the mission's
description closely enough to proceed without re-litigating it.** The gaps are
exactly what the mission already flagged as missing: real auth, real DB, payment,
email, admin, entitlements, and the entire visual identity.

No critical blocker found. Proceeding directly into Phase 1 (design system) per
owner's instruction, without further confirmation per detail, and will add the
R02 blueprint/prototype as reference docs once received.

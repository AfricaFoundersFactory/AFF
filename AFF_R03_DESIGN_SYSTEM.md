# AFF R03 Design System

Editorial, premium, calm. Replaces the previous dark navy/teal identity entirely.
No green as brand identity anywhere.

## 1. Colors

All colors are CSS custom properties defined in `app/globals.css`, mapped into
Tailwind v4 via `@theme inline` so they're usable as `bg-aff-*`, `text-aff-*`,
`border-aff-*` utilities. Component code should use the **semantic** token
names (left column); the raw palette (right column) should rarely be
referenced directly outside `globals.css`.

### Raw palette

| Token | Hex | Use |
|---|---|---|
| `--aff-ink` | `#151515` | Deep black, primary text, dark surfaces |
| `--aff-warm-white` | `#f7f6f2` | Page background |
| `--aff-pure-white` | `#ffffff` | Card/surface background |
| `--aff-violet` | `#6c2cf6` | Primary brand accent, filled CTA background |
| `--aff-violet-hover` | `#5a22d1` | CTA hover |
| `--aff-violet-text` | `#5b21d6` | Accent used as text/links/icons (AA-safe on white) |
| `--aff-periwinkle` | `#9ea7f2` | Decorative accent (diagrams, dots, dark-surface fills) |
| `--aff-pale-lavender` | `#ecebff` | Soft tint background (chips, alternating sections) |
| `--aff-indigo` | `#3f4bd1` | Secondary informational accent (replaces old teal/cyan) |
| `--aff-orange` | `#ff7a1a` | Secondary warm accent — fills/badges/icons only |
| `--aff-orange-text` | `#c65a0a` | Orange used as text (AA-safe) |
| `--aff-lime` | `#d5f135` | Rare fluorescent highlight — decorative only, **never** as text on white |

### Semantic tokens

| Token | Resolves to | Use |
|---|---|---|
| `--aff-bg` | warm white | Page background |
| `--aff-bg2` | pure white | Card / input surface |
| `--aff-bg3` | pale lavender | Tertiary tinted surface (alternating sections) |
| `--aff-text` | ink | Primary text |
| `--aff-muted` | `#5f5b6d` | Secondary/muted text |
| `--aff-accent` / `--aff-accent-hover` | violet text / violet hover | Links, icons, borders-on-hover |
| `--aff-accent-soft` | pale lavender | Soft accent fill (icon chips) |
| `--aff-accent-ink` | `#3b0f91` | Text sitting on an accent-soft chip |
| `--aff-cta-bg` / `--aff-cta-bg-hover` | violet / violet hover | Filled CTA button background |
| `--aff-cta-fg` | white | Filled CTA button text — **always** white, independent of `--aff-text`, so buttons stay AA-safe regardless of theme |
| `--aff-cyan` | indigo | Secondary informational state (e.g. "in progress", confidence %) |
| `--aff-line` / `--aff-line-strong` | ink @ 12%/24% | Hairline borders |
| `--aff-dark-bg` / `--aff-dark-fg` / `--aff-dark-muted` / `--aff-dark-line` | ink / warm white / ... | For deliberate dark panels (footer, selected editorial sections) — the "noir profond" register, used as an exception, not the default |

Green is not part of the brand palette. Where a status needs a "positive"
color, use violet, indigo/blue, neutral gray, or soft orange — never green,
per mission doctrine (§13).

### Two cascade pitfalls fixed here

1. `app/globals.css` sets base element rules (`a`, `body`, `::selection`,
   `:focus-visible`) inside `@layer base`. **Do not move them back to
   unlayered CSS.** Unlayered CSS always outranks Tailwind's layered
   utilities in the cascade regardless of specificity — an unlayered
   `a { color: ... }` would silently override `text-aff-cta-fg` (or any
   text-color utility) on every `<Link>`-based button, which is exactly the
   bug this fixes.

2. **Never override a `Button`/`ButtonLink` variant's text/border color via
   an extra `className` at the call site.** Tailwind v4 generates utility
   classes on demand, in scan order — not in the order they appear in a
   `className` string — so when two utilities both target the same
   property (e.g. `text-aff-text` from the `secondary` variant and
   `text-aff-dark-fg` passed in `className` to put that same button on a
   dark panel), whichever happens to come first in the generated
   stylesheet wins, regardless of position in the JSX. This made a
   "Parler à un mentor" button genuinely invisible (ink text on an ink
   background) in the home page's dark closing panel. The fix is
   `Button`'s `secondaryOnDark` variant — add a real variant for a new
   context instead of trying to override colors from outside.

## 2. Typography

Two font families only (mission §14 cap):

- **Plus Jakarta Sans** (`font-heading` / `font-body`) — interface, nav,
  buttons, dashboard, body copy, headings.
- **DM Serif Display** (`font-serif`) — editorial statements, quotes, and
  big numbers (`<Stat>`), normal and italic.

Defined in `lib/fonts.ts`, loaded via `next/font/google`, exposed as CSS vars
`--font-plus-jakarta-sans` / `--font-dm-serif-display` and mapped to the
Tailwind font utilities `font-heading`/`font-body`/`font-serif` in
`globals.css`.

## 3. Spacing, radius, shadow

- Radius tokens: `--radius-aff-sm` (8px, buttons/inputs), `--radius-aff-md`
  (14px), `--radius-aff-lg` (24px, cards), `--radius-aff-pill` (999px, pills/badges).
- Shadows are soft and rare — no heavy drop shadows:
  `--shadow-aff-card` for resting cards, `--shadow-aff-raised` for a
  featured/elevated card (e.g. the highlighted pricing tier), tinted with a
  touch of violet rather than pure black.
- Animation: 150–250ms, respects `prefers-reduced-motion` (see the
  `@media (prefers-reduced-motion: reduce)` block in `globals.css`).

## 4. Components (`components/ui/`)

| Component | Purpose |
|---|---|
| `Button` / `ButtonLink` | `primary` (filled violet), `secondary` (outline), `ghost`. Use `ButtonLink` for navigation, `Button` for in-page actions. |
| `Card` | Elevated white surface over the warm-white page. `padding`: `none`/`sm`/`md`/`lg`. |
| `StatusPill` | Generic qualitative pill. Tones: `neutral`, `accent`, `info`, `highlight`. |
| `MomentumPill` | Specific wrapper over `StatusPill` for the 4 Momentum levels (`paused`/`starting`/`steady`/`strong`). **Never** render Momentum as a numeric score — mission doctrine (§5): qualitative label only (e.g. "3 actions concrètes réalisées cette semaine"). |
| `ProgressMeter` | Thin progress bar (roadmap/plan completion). Not used for AFF Score, which has its own dedicated ring/bar treatment in `components/scoring/`. |
| `Stat` | Big serif numeral with optional suffix and label — AFF Score headline, pricing, key metrics. |
| `PricingCard` | Coaching pack card: eyebrow, title, price, description, bullet features, CTA. `featured` for the highlighted tier. |
| `Chip`, `Tag`, `Eyebrow`, `SectionHeading`, `Container` | Unchanged from R02-era implementation — already token-driven, so they picked up the new palette automatically with zero code changes. |

Existing domain components (`components/forms/*`, `components/scoring/*`,
`components/dashboard/*`, `components/home/*`) are all written against the
same `aff-*` token classes and inherited the new identity without edits,
confirmed by screenshot at 1440px and 390px (home, dashboard). Phase 2/3 will
revisit their *copy and layout*, not their base colors.

## 5. Accessibility

- All text-on-color combinations in this token set were chosen for WCAG AA
  at their intended usage (body text, buttons, pills). `--aff-orange` and
  `--aff-lime` are restricted to fills/icons, never body text on white —
  `--aff-orange-text` is the AA-safe variant for orange-as-text contexts.
- Focus is `:focus-visible` with a 2px solid violet outline, 2px offset.
- Respects `prefers-reduced-motion`.

## 6. What Phase 1 did **not** touch

Marketing section copy/layout (`components/home/*`), dashboard IA (Bonjour
[Prénom] → next step → Momentum/Score/Lab/30-day plan → 3 priorities →
progress → advanced tools), and navigation structure are Phase 2/3 work per
the mission's phase ordering. This phase only replaced the token system,
fonts, and added the missing primitives listed above.

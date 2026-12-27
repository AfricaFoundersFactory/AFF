# AFF Design System

Restful, easy to read, with clear colours. Since 27 December 2026 the dashboards share the look
of the home page (`public/sprint/style.css`): visitors and the owner found the former headline
typeface aggressive, then the first calm palette too dull. White blocks always have a visible line. The violet theme of R03 and its serif numerals are gone. Token names
were kept, so names such as `violet` or `lavender` no longer describe the colour.

## 1. Colors

All colors are CSS custom properties defined in `app/globals.css`, mapped into
Tailwind v4 via `@theme inline` so they're usable as `bg-aff-*`, `text-aff-*`,
`border-aff-*` utilities. Component code should use the **semantic** token
names (left column); the raw palette (right column) should rarely be
referenced directly outside `globals.css`.

### Raw palette

| Token | Hex | Use |
|---|---|---|
| `--aff-ink` | `#3f1529` | Plum: primary text, rare dark panels |
| `--aff-warm-white` | `#f8fcf9` | Page background |
| `--aff-pure-white` | `#ffffff` | Card/surface background |
| `--aff-violet` | `#8c1747` | Bordeaux: the one strong accent, filled CTA background |
| `--aff-violet-hover` | `#6b1036` | CTA hover |
| `--aff-violet-text` | `#8c1747` | Accent used as text, links, icons |
| `--aff-periwinkle` | `#7fc99e` | Decorative mint (diagrams, dots, dark-surface fills) |
| `--aff-pale-lavender` | `#d3efdd` | Pale mint tint (chips, active menu item, alternating sections) |
| `--aff-indigo` | `#3f6f5a` | Deep sage: secondary informational accent |
| `--aff-orange` | `#cf901a` | Ginger, for fills, borders and icons only |
| `--aff-orange-text` | `#855510` | Ginger used as text (AA-safe) |
| `--aff-lime` | `#fbc95b` | Ginger highlight, fills only |

### Semantic tokens

| Token | Resolves to | Use |
|---|---|---|
| `--aff-bg` | warm white | Page background |
| `--aff-bg2` | pure white | Card / input surface |
| `--aff-bg3` | pale mint | Tertiary tinted surface (alternating sections) |
| `--aff-text` | ink | Primary text |
| `--aff-title` | `#5b0f34` | Titles, a shade deeper than the text |
| `--aff-muted` | `#624555` | Secondary/muted text |
| `--aff-accent` / `--aff-accent-hover` | bordeaux / bordeaux hover | Links, icons, borders-on-hover |
| `--aff-accent-soft` | pale mint | Soft accent fill (icon chips) |
| `--aff-accent-ink` | `#6b1036` | Text sitting on an accent-soft chip |
| `--aff-cta-bg` / `--aff-cta-bg-hover` | bordeaux / bordeaux hover | Filled CTA button background |
| `--aff-cta-fg` | white | Filled CTA button text — **always** white, independent of `--aff-text`, so buttons stay AA-safe regardless of theme |
| `--aff-cyan` | deep sage | Secondary informational state (e.g. "in progress", confidence %) |
| `--aff-line` / `--aff-line-strong` | bordeaux @ 26%/46% | Borders of cards and fields |
| `--aff-dark-bg` / `--aff-dark-fg` / `--aff-dark-muted` / `--aff-dark-line` | ink / warm white / ... | For deliberate dark panels (footer, selected editorial sections) — the "noir profond" register, used as an exception, not the default |

Tailwind's `amber-300/400/500`, `red-400/500` and `emerald-300/500` are remapped in
`globals.css` to shades that stay readable on white: the old ones came from a dark theme.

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

One family, **Lexend**, for everything: titles, text, buttons, numbers. The file is
`public/sprint/fonts/lexend.woff2`, declared in `app/globals.css` and shared with the home
page, so nothing is requested from Google, at build time or in the browser.

- Weights stay light: 380 for text, `font-medium` 460, `font-semibold` 510, `font-bold` 550.
- No text under 12.5px. `text-xs` is 13px, `text-sm` 15px.
- No capitals for labels and no wide letter spacing: sentence case everywhere.

## 3. Spacing, radius, shadow

- Radius tokens: `--radius-aff-sm` (10px, buttons/inputs), `--radius-aff-md`
  (14px), `--radius-aff-lg` (20px, cards), `--radius-aff-pill` (999px, pills/badges).
- Shadows are soft and rare — no heavy drop shadows:
  `--shadow-aff-card` for resting cards, `--shadow-aff-raised` for a
  featured/elevated card (e.g. the highlighted pricing tier), tinted with
  plum rather than pure black.
- Animation: 150–250ms, respects `prefers-reduced-motion` (see the
  `@media (prefers-reduced-motion: reduce)` block in `globals.css`).

## 4. Components (`components/ui/`)

| Component | Purpose |
|---|---|
| `Button` / `ButtonLink` | `primary` (filled bordeaux), `secondary` (outline), `ghost`. Use `ButtonLink` for navigation, `Button` for in-page actions. |
| `Card` | Elevated white surface over the warm-white page. `padding`: `none`/`sm`/`md`/`lg`. |
| `StatusPill` | Generic qualitative pill. Tones: `neutral`, `accent`, `info`, `highlight`. |
| `MomentumPill` | Specific wrapper over `StatusPill` for the 4 Momentum levels (`paused`/`starting`/`steady`/`strong`). **Never** render Momentum as a numeric score — mission doctrine (§5): qualitative label only (e.g. "3 actions concrètes réalisées cette semaine"). |
| `ProgressMeter` | Thin progress bar (roadmap/plan completion). Not used for AFF Score, which has its own dedicated ring/bar treatment in `components/scoring/`. |
| `Stat` | Big numeral with optional suffix and label — AFF Score headline, pricing, key metrics. |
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
- Focus is `:focus-visible` with a 3px solid bordeaux outline, 2px offset.
- Respects `prefers-reduced-motion`.

## 6. What R03 Phase 1 did **not** touch

Marketing section copy/layout (`components/home/*`), dashboard IA (Bonjour
[Prénom] → next step → Momentum/Score/Lab/30-day plan → 3 priorities →
progress → advanced tools), and navigation structure are Phase 2/3 work per
the mission's phase ordering. This phase only replaced the token system,
fonts, and added the missing primitives listed above.

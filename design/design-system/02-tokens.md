# Tokens

## Three tiers

| Tier | Example | Who uses it | Rule |
| --- | --- | --- | --- |
| **Primitive** | `red-600`, `flour-200`, `space-4`, `duration-base` | Only semantic tokens | Raw values. Never referenced in components or screens. |
| **Semantic** | `action-primary`, `ink-muted`, `fresh-bg`, `viz-1`, `shadow-2` | Screens, patterns, components | Named for **purpose**. Each theme points them at different primitives. |
| **Component** | `button-primary-bg`, `table-row-selected`, `kpi-delta-up` | One component | Alias a semantic token. Override here to restyle one component without touching the rest. |

The page's **Colors** view lists all three tiers in one list. Semantic tokens show their per-theme alias (`{red-600}` → `var(--red-600)`), and component tokens alias semantic ones (`{action-primary}`).

## Naming

`[group]-[role]-[variant]-[state]`, lowercase and hyphenated, no colour words in semantic names.

- Grounds: `bg`, `surface`, `surface-sunken`, `surface-raised`, `surface-inverse`, `surface-brand`
- Text: `ink`, `ink-muted`, `ink-subtle`, `ink-disabled`, `ink-inverse`, `ink-link`, `ink-brand`
- Pairs: every fill that carries text has an `on-` partner (`action-primary` / `on-action-primary`)
- Status: `{success|warning|danger|info|neutral}-{fg|bg|border|solid}` + `on-{status}-solid`
- Bakery: `{fresh|aging|dayold|waste|soldout|proofing|baking}-{fg|bg}`
- Data: `viz-1…8` (categorical), `viz-seq-1…7`, `viz-div-neg-3…pos-3`, `viz-target`, `viz-comparison`, `viz-grid`, `viz-axis`

## Themes

| Theme id | Use | Ground → text | Notes |
| --- | --- | --- | --- |
| `light` | Default everywhere | `flour-50` → `flour-900` | First theme. Tokens without a value in another theme inherit from here. |
| `dark` | Area managers at night, HQ preference | `flour-975` → `flour-50` | A warm "oven" dark, never pure black. Accents step lighter, and text on them turns dark (`on-action-primary` = `flour-975`). |
| `bright` | Branch tablets under strong lights | `flour-0` → `flour-975` | Text 7:1, borders `flour-500` and up at 2px, shadows become outlines, pills get outlines. |

Set the theme with `data-theme` on `<html>`. With no attribute, follow `prefers-color-scheme`.

## Contrast guarantees

Text tokens: `ink` and `ink-muted` reach ≥ 4.5:1 on `bg`, `surface`, `surface-sunken` and `surface-raised`. `ink-subtle` reaches ≥ 4.5:1 on `bg`, `surface` and `surface-sunken`. Every `*-fg` reaches it on its own `*-bg` and on `surface`, and every `on-*` on its fill. In `bright` the floor is 7:1. Non-text marks (`border-strong`, `focus-ring`, `brand`, `viz-1…8`) reach ≥ 3:1 on `surface`. The exceptions are `viz-7` gold in light (2.96:1), which always gets a direct label or table, and `ink-disabled`, which is exempt by WCAG and never carries information. A generator check enforces all of this, so a failing pair can't ship.

## Type

| Group | Family | Styles |
| --- | --- | --- |
| Display | Fraunces (SOFT axis 100) | `display-xl` 48/52 · `display-l` 36/42 · `display-m` 28/34 · `display-s` 22/28, weight 600 |
| Interface | Plus Jakarta Sans | `heading-l` 20/28 · `heading-m` 16/24 · `heading-s` 14/20 · `body-l` 16/24 · `body` 14/20 · `body-strong` · `body-s` 13/18 · `caption` 12/16 · `overline` 11/16 caps · `touch-body` 18/28 · `touch-label` 16/24 |
| Numerals | Plus Jakarta Sans + `tabular-nums` | `num-hero` 40/44 · `num-xl` 28/32 · `num-l` 20/28 · `num-m` 14/20 · `num-touch` 24/32 |
| Code | JetBrains Mono | `mono` 13/20 for IDs, SKUs, PO and invoice numbers |
| Brand display | Fraunces Black (900, SOFT 100) | `hero-xl` 172/0.92 · `hero-l` 112/0.94 · `hero-m` 72/0.96 · `hero-s` 40/1 · `title-serif` 28/1.1 (800). Website and app headlines only, through the `Display` atom |

The font files are in `fonts/` (latin + latin-ext; latin-ext carries ₱ U+20B1). Every numeric context adds class `ph-num` (`font-variant-numeric: tabular-nums lining-nums`).

## Space, radius, elevation, borders

- **Spacing (4-pt):** `space-0.5` 2 · `space-1` 4 · `space-1.5` 6 · `space-2` 8 · `space-3` 12 · `space-4` 16 · `space-5` 20 · `space-6` 24 · `space-8` 32 · `space-10` 40 · `space-12` 48 · `space-16` 64 · `space-20` 80 · `space-24` 96 · `space-32` 128 (between marketing sections)
- **Radius:** `radius-xs` 4 · `radius-sm` 6 · `radius-md` 8 · `radius-lg` 12 · `radius-xl` 16 · `radius-2xl` 24 (app cards) · `radius-3xl` 28 (promo and hero panels, the floating tab bar) · `radius-pill` (actions, chips)
- **Elevation:** `shadow-1` cards · `shadow-2` menus, popovers, sticky headers · `shadow-3` modals, drawers, ⌘K · `shadow-4` toasts. Each is warm-tinted in light, black with a hairline highlight in dark, and a solid outline in bright.
- **Borders:** `border-width-hairline` 1px, `border-width-strong` 2px, `focus-ring-width` 2px, `focus-ring-offset` 2px

## Motion

| Token | Value | Use |
| --- | --- | --- |
| `duration-fast` | 120ms | Hover, press, checkbox tick |
| `duration-base` | 200ms | Popovers, tooltips, tab indicator |
| `duration-slow` | 320ms | Drawers, modals, toasts in |
| `duration-deliberate` | 480ms | Once-off moments: freshness state change, sync complete |
| `ease-standard` / `ease-enter` / `ease-exit` | cubic-bezier | Moving / arriving / leaving |
| `ease-linear` | linear | Timers and progress only |
| `duration-morph` | 420ms | Indicators that travel to a choice; shared elements between screens |
| `duration-reveal` | 900ms | Hero headline rise; content revealing on scroll |
| `duration-count` | 1400ms | Numbers counting up; charts drawing |
| `duration-ambient` | 6500ms | Steam loop |
| `ease-rise` | cubic-bezier(0.2, 0.7, 0.1, 1) | Things arriving from below: fast start, long soft landing |
| `ease-morph` | cubic-bezier(0.65, 0, 0.35, 1) | Things changing shape or place: even in and out |

Under `prefers-reduced-motion: reduce`, every duration becomes 0ms, every animation shows its end state, steam is hidden, spinners slow down and skeleton pulses stop. How the motion tokens are used is in *Brand expression and motion*.

## Brand grounds

| Ground | Text | Muted text | Accent | Checked pairs |
| --- | --- | --- | --- | --- |
| `surface-oven` #24120C | `on-surface-oven` | `on-surface-oven-muted` | `oven-accent` #F0B04F | flour 16.6:1 · accent 9.45:1 |
| `surface-butter` #F0B04F | `on-surface-butter` | `ink-crust` | ink rule | crust 6.97:1 |
| `surface-ube` #5E33A2 | `on-surface-ube` | `on-surface-ube-muted` | `ube-accent` #F7C873 | white 8.5:1 · muted 6.45:1 · accent 5.45:1 |
| `action-primary` (red) | `on-action-primary` | | | white 5.77:1 |

## Layers, breakpoints, grid, density

- **z-index:** `z-base` 0 · `z-raised` 10 (pinned columns) · `z-sticky` 100 · `z-header` 200 · `z-drawer` 300 · `z-overlay` 400 · `z-modal` 500 · `z-popover` 600 · `z-toast` 700 · `z-tooltip` 800 · `z-command` 900
- **Breakpoints:** `bp-sm` 480 (large phones) · `bp-md` 768 (tablet portrait) · `bp-lg` 1024 (tablet landscape) · `bp-xl` 1280 (desktop) · `bp-2xl` 1536
- **Grid:** 4 / 8 / 12 columns at < `bp-md` / `bp-md`–`bp-lg` / ≥ `bp-lg`. Gutters `grid-gutter-mobile` 16 · `-tablet` 20 · `-desktop` 24, margins 16 → 32, max width `content-max` 1440
- **Density:** `control-h-compact` 28 · `control-h-comfortable` 36 · `control-h-touch` 48. Rows are 32 / 44 / 56. `touch-target-min` is 44 at every density.

## Pipeline: one source, three outputs

1. **Source:** `tokens.json` on this page (edit tokens here; the page regenerates `tokens.css`).
2. **W3C DTCG:** `assets/Developer/pidols-hq.tokens.dtcg.json` has `primitive`, `semantic` and `component` groups with `$type`, `$value`, aliases (`{primitive.color.red.600}`) and theme modes in `$extensions["com.pidols.modes"]`. Feed it to Style Dictionary or Tokens Studio, and to **Figma variables**: one collection per tier, with `light` / `dark` / `bright` as modes on the semantic collection.
3. **CSS:** `assets/Developer/pidols-hq.tokens.css` holds custom properties per theme, plus density blocks, reduced motion and the **shadcn/ui bridge** (`--background`, `--foreground`, `--primary`, `--ring`, `--radius`, `--chart-1…5`).
4. **Tailwind:** `assets/Developer/tailwind-preset.js` maps every utility to a variable (`bg-surface`, `text-ink-muted`, `border-border-strong`, `shadow-2`, `rounded-lg`, `text-num-m`, `h-control`, `min-h-touch`, `z-modal`, `duration-base`). Themes and density switch through attributes, so you don't need `dark:` variants.

```js
// tailwind.config.js (v3)
module.exports = { presets: [require('./tailwind-preset.js')], content: ['./src/**/*.{ts,tsx}'] };
```
```css
/* app.css (v4) */
@import "./pidols-hq.tokens.css";
@theme inline { --color-surface: var(--surface); --color-ink: var(--ink); --color-primary: var(--action-primary); /* … */ }
```

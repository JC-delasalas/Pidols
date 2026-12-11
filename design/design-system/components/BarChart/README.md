# BarChart

Ranks categories (usually branches) with target and last-year ticks.

## Anatomy

1. Label column (name + code)
2. Bar from zero (categorical slot)
3. Target tick (`viz-target`) and last-year tick (`viz-comparison`) with a surface halo
4. Value; below target gets `danger-fg` and an icon

## States

| State | Treatment |
| --- | --- |
| hover | Row `state-hover`. |
| focus | Rows are focusable and read their full sentence. |
| active | n/a |
| disabled | n/a |
| loading | Skeleton rows. |
| error | n/a |
| read-only | n/a |
| skeleton | n/a |
| offline | As `LineChart`. |

## Keyboard and screen readers

- **ARIA:** A list; each row's `aria-label` carries value, target and last year.

## Do and don't

- ✅ Sort descending; cap at 10–12 rows with a "See all" link
- ❌ Truncate the zero baseline
- ❌ Colour bars by rank

## What you provide

`data` ({label, meta, value, target, compare}), `valueFormat`, `showTarget`, `showCompare`, `highlight`, `maxRows`, `slot`.

## Code

```jsx
// window.Pidols (namespace) — React 18; load tokens.css + components/bundle.css
const P = window.Pidols;
<P.BarChart title="Average daily sales" data={branches.map(b => ({ label: b.name, value: b.ads, target: b.target, compare: b.adsLY }))} showTarget showCompare valueFormat={P.format.peso} />
```

# Heatmap

Magnitude across two dimensions with one-hue sequential colour (branch × weekday, region × hour).

## Anatomy

1. Column headers
2. Row headers
3. Cells: `viz-seq-1…7` with the value printed (ink switches on steps 5–7)
4. Scale legend

## States

| State | Treatment |
| --- | --- |
| hover | Native title with the full sentence. |
| focus | n/a |
| active | n/a |
| disabled | n/a |
| loading | Skeleton grid. |
| error | n/a |
| read-only | n/a |
| skeleton | n/a |
| offline | As `LineChart`. |

## Keyboard and screen readers

- **ARIA:** `role=table` grid with row and column headers; Table toggle.

## Do and don't

- ✅ Fix the domain across views so colours compare
- ❌ Diverging colours for one-sided measures

## What you provide

`rows`, `cols`, `values` (row-major), `valueFormat`, `domain`.

## Code

```jsx
// window.Pidols (namespace) — React 18; load tokens.css + components/bundle.css
const P = window.Pidols;
<P.Heatmap title="Wastage by weekday" rows={branches} cols={days} values={matrix} domain={[0.02, 0.085]} />
```

# LineChart

Change over time against last year and a target, on one y-axis.

## Anatomy

1. `ChartFrame`: title, subtitle, legend, Table toggle
2. Horizontal gridlines (`viz-grid`)
3. Last year: `viz-comparison`, dashed, drawn behind
4. Current: categorical slot 1, 2px
5. Target: `viz-target`, dashed
6. Crosshair + tooltip on hover

## States

| State | Treatment |
| --- | --- |
| hover | Crosshair, dots on every series, tooltip with all values. |
| focus | The Table toggle is the keyboard path to every value. |
| active | n/a |
| disabled | n/a |
| loading | Frame with a skeleton plot. |
| error | `EmptyState compact kind=error` in the plot. |
| read-only | n/a |
| skeleton | n/a |
| offline | Subtitle says "Cached 6:41 AM". |

## Keyboard and screen readers

- **ARIA:** SVG `role=img` with a text summary; the Table view is the accessible equivalent.

## Do and don't

- ✅ Lines may start above zero; say the unit in the subtitle
- ✅ Grey for comparison, brand slot for now
- ❌ Two y-axes
- ❌ More than 4 lines (facet instead)

## What you provide

`title`, `subtitle`, `labels`, `series` ({id, name, data, slot 1–8 | role: comparison|target}), `target`, `yFormat`, `height`, `area`, `zeroBased`.

## Code

```jsx
// window.Pidols (namespace) — React 18; load tokens.css + components/bundle.css
const P = window.Pidols;
<P.LineChart title="Net sales by month" labels={months} series={[{ id: 'ly', name: '2025', data: ly, role: 'comparison' }, { id: 'ty', name: '2026', data: ty, slot: 1 }]} target={19} yFormat={v => '₱' + v + 'M'} />
```

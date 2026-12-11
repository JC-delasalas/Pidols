# DateRangePicker

Picks a reporting period: presets first, calendar second, optional last-year comparison.

## Anatomy

1. Trigger field: preset name in bold + date span
2. Popover: presets list | month calendar grid
3. Compare toggle
4. Footer: day count, Cancel, Apply

## States

| State | Treatment |
| --- | --- |
| hover | Day cells `state-hover`; range preview follows the pointer. |
| focus | Roving focus inside the grid; `is-today` outline. |
| active | Edges in `action-primary`, in-range days `brand-soft`. |
| disabled | Future days disabled (`ink-disabled`). |
| loading | n/a |
| error | "End date is before start" under the field. |
| read-only | Trigger shows the period with the lock affordance. |
| skeleton | Field block. |
| offline | Works; data for the range may be cached (the page says so). |

## Keyboard and screen readers

- **Keyboard:** Arrows move by day/week, Enter picks, Esc closes. Presets are buttons in Tab order.
- **ARIA:** Trigger `aria-haspopup="dialog"`; calendar `role="grid"` with full date `aria-label` per day; selected days `aria-selected`.

## Do and don't

- ✅ Default HQ views to Month to date; branch views to Today
- ❌ Allow future dates for actuals

## What you provide

`value`/`onChange({from,to})`, `today`, `presets`, `compare`/`onCompareChange`.

## Code

```jsx
// window.Pidols (namespace) — React 18; load tokens.css + components/bundle.css
const P = window.Pidols;
<P.DateRangePicker label="Reporting period" today={new Date()} compare={cmp} onCompareChange={setCmp} />
```

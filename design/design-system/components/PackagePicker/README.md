# PackagePicker

Compare and choose a franchise package: big prices side by side, a red block that slides to the chosen one, its details below.

**Use it for:** The franchise page; any choose-one-of-three where the price is the headline.  

## Anatomy

1. Row of options: amount (Fraunces Black), name, floor area
2. Red thumb that travels (`duration-morph`)
3. Detail slot that fades up when the choice changes

## States

| State | Treatment |
| --- | --- |
| hover | Unchosen columns tint slightly. |
| focus | 2px `focus-ring` outline with a 2px gap (`focus-ring-offset`); never removed. |
| active | Thumb slides; text cross-fades to `on-action-primary`; details fade up. Under `prefers-reduced-motion: reduce` it shows its end state at once. |
| disabled | n/a |
| loading | n/a |
| error | n/a |
| read-only | n/a |
| skeleton | n/a |
| offline | n/a |

## Keyboard and screen readers

- **Keyboard:** Tab to each package; Enter or Space chooses.
- **ARIA:** `role=radiogroup` with `role=radio` options.

## Do and don't

- ✅ Keep to three packages
- ✅ Put what's included and an apply button in the detail slot
- ❌ Hide the price behind a click

## What you provide

`options` (value, amount, name, sub), `value`, `onChange`, `children` (details), `label`.

## Code

```jsx
// window.Pidols (namespace) — React 18; load tokens.css + components/bundle.css
const P = window.Pidols;
<P.PackagePicker value={pkg} onChange={setPkg} options={[{ value: 'store', amount: '₱500K', name: 'Store', sub: '15 to 20 sqm' }, …]}>{details}</P.PackagePicker>
```

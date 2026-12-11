# CountUp

A number that counts up to its value once when it scrolls into view, so the figure that matters gets a moment.

**Use it for:** The one hero number on a card: sales today, points, members, pre-orders.  
**Not for:** Table cells, numbers that update live every few seconds, anything the user just typed.

## Anatomy

1. Visible animated number (hidden from screen readers)
2. Visually hidden final value (read by screen readers)

## States

| State | Treatment |
| --- | --- |
| hover | n/a |
| focus | n/a |
| active | Counts up over `duration-count` with an ease-out curve. Under `prefers-reduced-motion: reduce` it shows its end state at once. |
| disabled | n/a |
| loading | Show the final value when it arrives; don't count from a placeholder. |
| error | n/a |
| read-only | Same. |
| skeleton | Hide until the value exists. |
| offline | Shows the cached value without animating. |

## Keyboard and screen readers

- **ARIA:** Screen readers get only the final, formatted value.

## Do and don't

- ✅ Pass a `format` that matches the rest of the page (₱ with thousands, % to one decimal)
- ❌ Use more than two count-ups in one view: motion only works where it is rare

## What you provide

`value`, `format`, `duration`.

## Code

```jsx
// window.Pidols (namespace) — React 18; load tokens.css + components/bundle.css
const P = window.Pidols;
<P.CountUp value={12480} format={(v) => '₱' + Math.round(v).toLocaleString('en-PH')} />
```

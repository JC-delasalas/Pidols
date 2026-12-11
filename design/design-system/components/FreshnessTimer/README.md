# FreshnessTimer

Makes freshness visible: time left in the product's window, then the day-old state.

## Anatomy

1. Ring (or bar) showing the remaining fraction
2. Stage icon: croissant (fresh), timer (aging), history (day-old)
3. Product, time left, baked time and window

## Variants

| Variant | Use |
| --- | --- |
| `ring` | Cards and the shelf view. |
| `bar` | Tables and lists (`showName` to print the product). |
| `lg ring` | Branch tablet. |

## States

| State | Treatment |
| --- | --- |
| hover | n/a |
| focus | n/a |
| active | Fresh → Aging at the last 25% of the window → Day-old when it ends. The change animates once (`duration-deliberate`). |
| disabled | n/a |
| loading | n/a |
| error | n/a |
| read-only | n/a |
| skeleton | n/a |
| offline | Runs on the device clock; works offline. |

## Keyboard and screen readers

- **ARIA:** `role=img` with the full sentence ("Ensaymada Big: Aging, 28m left. Baked 7:10 PM."). Updates are not announced every minute.

## Do and don't

- ✅ Set windows per product in Products & recipes
- ❌ Show a countdown in seconds

## What you provide

`product`, `bakedAt`, `windowMins`, `now`, `variant`, `size`, `soldOut`, `showName`.

## Code

```jsx
// window.Pidols (namespace) — React 18; load tokens.css + components/bundle.css
const P = window.Pidols;
<P.FreshnessTimer product="Pandesal 25 pcs" bakedAt={batch.bakeEnd} windowMins={480} />
```

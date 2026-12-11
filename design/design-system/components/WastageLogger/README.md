# WastageLogger

Logs wastage in three taps on the branch tablet: product, quantity, reason. Works offline.

## Anatomy

1. Step 1: product tiles (name, on-shelf count, freshness pill)
2. Step 2: large `QuantityStepper` with the peso cost as hint
3. Step 3: reason chips
4. Optional note and photo
5. Submit button that states the quantity and cost
6. Live status line

## States

| State | Treatment |
| --- | --- |
| hover | Tiles and chips `surface-sunken`. |
| focus | 2px `focus-ring` outline with a 2px gap (`focus-ring-offset`); never removed. |
| active | Selected tile `brand-soft` with `brand` border; chip `brand-soft`. |
| disabled | Submit disabled until product, quantity and reason are set. |
| loading | Submit loading. |
| error | Quantity over the shelf count is blocked by the stepper's max. |
| read-only | n/a |
| skeleton | n/a |
| offline | Saves to the device: "Saved on this tablet… syncs when the connection is back." |

## Keyboard and screen readers

- **Keyboard:** Tiles and chips are radio groups (`role=radio`); Tab between steps.
- **ARIA:** Each step is a `fieldset` with a numbered legend; status line is `role=status`.

## Do and don't

- ✅ Default the reason to "Unsold day-old" at closing
- ❌ Ask for a photo every time (only for Bad order and QA hold)

## What you provide

`products` ({id,name,onShelf,unit,unitCost,state}), `reasons`, `onSubmit(record)`, `offline`, `defaultProduct`.

## Code

```jsx
// window.Pidols (namespace) — React 18; load tokens.css + components/bundle.css
const P = window.Pidols;
<P.WastageLogger products={shelf} offline={!online} onSubmit={rec => queue.add(rec)} />
```

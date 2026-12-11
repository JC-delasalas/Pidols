# Icon

Lucide line icons (ISC licence): 2px stroke on a 24px grid, drawn in `currentColor`.

## Sizes

| Size | Use |
| --- | --- |
| `16` | `icon-sm`: compact controls, table cells. |
| `20` | `icon-md`: default. |
| `24` | `icon-lg`: touch, empty states. |

## States

| State | Treatment |
| --- | --- |
| hover | n/a |
| focus | n/a |
| active | n/a |
| disabled | n/a |
| loading | n/a |
| error | n/a |
| read-only | n/a |
| skeleton | n/a |
| offline | n/a |

## Keyboard and screen readers

- **ARIA:** Decorative by default (`aria-hidden`); pass `label` when the icon is the only content.

## Do and don't

- ✅ Use the bakery set for bakery meaning: croissant = fresh/product, flame = baking/oven, wheat = proofing, history = day-old
- ❌ Mix icon libraries
- ❌ Fill icons

## What you provide

`name` (see `Pidols.iconNames`), `size`, `label`, `strokeWidth`.

## Code

```jsx
// window.Pidols (namespace) — React 18; load tokens.css + components/bundle.css
const P = window.Pidols;
<P.Icon name="croissant" size={20} />
```

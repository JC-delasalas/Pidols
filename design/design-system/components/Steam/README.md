# Steam

Steam rising off warm bread. It means "fresh out of the oven", so it only appears over food that is.

**Use it for:** Over the hero photo, an order-tracking hero while baking, the production now-card.  
**Not for:** Cakes, cold items, icons, anything that isn't hot.

## Anatomy

1. Three soft strokes that rise and fade on a loop (`duration-ambient`)

## States

| State | Treatment |
| --- | --- |
| hover | n/a |
| focus | n/a |
| active | Loops gently. Hidden under reduced motion. |
| disabled | n/a |
| loading | n/a |
| error | n/a |
| read-only | n/a |
| skeleton | n/a |
| offline | n/a |

## Keyboard and screen readers

- **ARIA:** Decorative: `aria-hidden`.

## Do and don't

- ✅ Position it over the steam already in the photo so the two read as one
- ❌ Use more than one per screen

## What you provide

`size`, `style` (position it in a relatively positioned parent).

## Code

```jsx
// window.Pidols (namespace) — React 18; load tokens.css + components/bundle.css
const P = window.Pidols;
<div style={{ position: 'relative' }}><img … /><P.Steam size={200} style={{ left: '44%', top: '10%' }} /></div>
```

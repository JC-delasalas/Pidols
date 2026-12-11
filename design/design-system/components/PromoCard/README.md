# PromoCard

A promoted item on its own brand ground: the monthly Bread Club exclusive, a new bread.

**Use it for:** One per screen at most: app home, Club section.  
**Not for:** Lists of items (use `ProductTile`).

## Anatomy

1. Whole card is one link
2. `FoodPhoto` feathered into the card at the bottom
3. Small label in the ground's accent
4. Title in Fraunces Black 34px
5. Price and a pill CTA

## Variants

| Variant | Use |
| --- | --- |
| `tone=ube` | `surface-ube` with `ube-accent` label. Club exclusives. |
| `tone=oven` | `surface-oven` with `oven-accent`. |
| `tone=butter` | `surface-butter` with an ink CTA. |

## States

| State | Treatment |
| --- | --- |
| hover | Lifts 4px and tilts −0.4°; the photo pushes in to 105%. |
| focus | 2px `focus-ring` outline with a 2px gap (`focus-ring-offset`); never removed. |
| active | n/a |
| disabled | n/a |
| loading | n/a |
| error | n/a |
| read-only | n/a |
| skeleton | Card in its ground colour. |
| offline | Still navigates; the target screen handles offline. |

## Keyboard and screen readers

- **ARIA:** One link; its text is the title, label and CTA together.

## Do and don't

- ✅ Say why it's special in the label: "Only in the Club this December"
- ❌ Put two promo cards side by side on a phone

## What you provide

`label`, `title`, `price`, `image`, `alt`, `cta`, `href`, `tone`.

## Code

```jsx
// window.Pidols (namespace) — React 18; load tokens.css + components/bundle.css
const P = window.Pidols;
<P.PromoCard tone="ube" label="Only in the Club this December" title="Ube Cheese Ensaymada" price="₱—" image={photos.ube} href="#" />
```

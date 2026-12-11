# FoodPhoto

A food photo shot on the same brand ground it sits on, with its edge feathered so the food looks placed on the page, not boxed.

**Use it for:** Menu items, promo cards, plans, app headers.  
**Not for:** People, logos, screenshots (no feather; use a plain `img`).

## Anatomy

1. Image with `object-fit: cover`
2. Optional feather mask
3. Optional slow push-in (`drift`)

## Variants

| Variant | Use |
| --- | --- |
| `feather=radial` | Edges melt on all sides. Breads on `surface-butter`. |
| `feather=bottom` | Melts into the card below it. Promo cards. |
| `feather=left · right` | Melts into copy beside it. |
| `feather=none` | Full-bleed photos: heroes, the store. |
| `drift` | A 14s push-in from 108%, once. |

## States

| State | Treatment |
| --- | --- |
| hover | Inside a `ProductTile` the photo scales to 103.5% and tilts −0.6°. |
| focus | n/a |
| active | n/a |
| disabled | n/a |
| loading | Lazy-loaded; the ground colour shows until it arrives. |
| error | Ground colour only; never a broken-image icon. |
| read-only | n/a |
| skeleton | The ground colour. |
| offline | Cached image or ground colour. |

## Keyboard and screen readers

- **ARIA:** Pass a real `alt` for food the customer is choosing; `alt=""` when the name is right beside it.

## Do and don't

- ✅ Shoot every bread on `surface-butter` (#F0B04F) and ube on `surface-ube` (#5E33A2), lit from the upper left
- ✅ Keep the same angle (three-quarter overhead) across the menu
- ❌ Mix photo styles in one grid
- ❌ Put a feathered photo on a ground of another colour

## What you provide

`src`, `alt`, `ratio`, `feather`, `drift`, `position`.

## Code

```jsx
// window.Pidols (namespace) — React 18; load tokens.css + components/bundle.css
const P = window.Pidols;
<P.FoodPhoto src={photos.spanish} alt="Spanish bread" />
```

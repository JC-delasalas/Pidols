# Hero

The website's opening: a full-bleed food photo, the headline rising in, steam over the bread, the photo slowly settling.

**Use it for:** The top of the home page and the franchise page. One per page.  

## Anatomy

1. Photo (drifts in over 14s)
2. Scrim that darkens the side the copy sits on
3. Optional `Steam` over the food
4. Optional `mascot`: the full mascot (the `Logo` atom, `mascot` variant) standing on the bottom edge on the food side, rising in once after the photo. Home page only.
5. `SiteHeader` slot
6. Copy: `Display` xl (rises in), lede, two pill actions

## Variants

| Variant | Use |
| --- | --- |
| `align=end` | Copy on the right, food on the left. Default. |
| `align=start` | Copy on the left. |

## States

| State | Treatment |
| --- | --- |
| hover | n/a |
| focus | n/a |
| active | One orchestrated entrance: headline lines rise (0, 110ms), lede and actions fade up at 450 and 600ms. Under `prefers-reduced-motion: reduce` it shows its end state at once. |
| disabled | n/a |
| loading | Oven ground until the photo arrives. |
| error | n/a |
| read-only | n/a |
| skeleton | n/a |
| offline | n/a |

## Do and don't

- ✅ Keep the food in the light and the copy in the dark part of the frame
- ✅ One primary (butter) and one secondary (inverse) action
- ❌ Add a carousel or a second animated element

## What you provide

`image`, `alt`, `lines`, `lede`, `actions`, `header`, `align`, `steam`, `mascot` (`src`, or `{ src, size, alt }`), `minHeight`.

## Code

```jsx
// window.Pidols (namespace) — React 18; load tokens.css + components/bundle.css
const P = window.Pidols;
<P.Hero image={photos.hero} alt="…" lines={['Mainit', 'pa.']} steam={{ x: '44%', y: '10%' }} header={<P.SiteHeader … />} lede="…" actions={…} />
```

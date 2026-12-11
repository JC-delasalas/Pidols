# ProductTile

One item on the menu: feathered photo, serif name, price and one line of description.

**Use it for:** The bread menu on the website and in the app's order screen header.  
**Not for:** Order lines with quantities (use an app order row with `QuantityStepper`).

## Anatomy

1. `FoodPhoto` (radial feather)
2. Rule in `currentColor`, then name (`title-serif`) and price (tabular, 800)
3. Description and unit in `ink-crust`
4. Optional text link

## Variants

| Variant | Use |
| --- | --- |
| `feature` | 44px name and a 5:4 photo. The best-seller, spanning two rows. |
| `ratio` | Override the photo ratio when a feature must fill a taller cell. |

## States

| State | Treatment |
| --- | --- |
| hover | The photo lifts (103.5%, −0.6°). |
| focus | Focus goes to the link inside, not the tile. |
| active | n/a |
| disabled | n/a |
| loading | Ground colour where the photo goes; text as `Skeleton` lines. |
| error | n/a |
| read-only | n/a |
| skeleton | Photo block in the ground colour + two lines. |
| offline | n/a |

## Do and don't

- ✅ Show prices with centavos: ₱58.50
- ✅ Keep descriptions to one sentence that names the texture or filling
- ❌ Add badges, stars or ratings on top of the photo

## What you provide

`name`, `price`, `unit`, `description`, `image`, `alt`, `href`, `cta`, `feature`, `ratio`.

## Code

```jsx
// window.Pidols (namespace) — React 18; load tokens.css + components/bundle.css
const P = window.Pidols;
<P.ProductTile name="Spanish Bread" price="₱58.50" unit="Pack of 4." description="Rolled in breadcrumbs around a sweet butter filling." image={photos.spanish} />
```

# BranchMap

Where the branches are, at a glance, without map tiles: real coordinates on a light lat/long grid.

## Anatomy

1. Canvas sized to the Philippines' proportions
2. Latitude guides and region labels (NCR, North Luzon, South Luzon, VisMin)
3. Pins: shape + colour by status (circle open, square pre-opening, triangle suspended)
4. Optional size by a metric
5. Selected pin card
6. Legend

## States

| State | Treatment |
| --- | --- |
| hover | Pin scales 1.25×. |
| focus | Pins are buttons; ring. |
| active | Selected pin ring + card. |
| disabled | n/a |
| loading | Canvas with skeleton. |
| error | n/a |
| read-only | n/a |
| skeleton | n/a |
| offline | Fully offline: no tiles to fetch. |

## Keyboard and screen readers

- **Keyboard:** Tab moves between pins (sorted north to south); Enter selects.
- **ARIA:** Group label with the count; each pin reads name, region, status and metric. Pair with a table for full detail.

## Do and don't

- ✅ Use for network-level status; use a table for comparison
- ❌ Read distances off it: it is a schematic, not a street map. For routing use the device's maps app

## What you provide

`branches` ({id,name,region,type,status,lat,lng,…}), `selected`, `onSelect`, `metric`, `height`.

## Code

```jsx
// window.Pidols (namespace) — React 18; load tokens.css + components/bundle.css
const P = window.Pidols;
<P.BranchMap branches={branches} selected={id} onSelect={setId} metric={{ key: 'sales', label: 'Net sales', format: v => P.format.peso(v, { compact: true }) }} />
```

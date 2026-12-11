# BakeBoard

Today's ovens as lanes over time: each batch shows proofing (hatched) then baking (solid), coloured and labelled by stage.

## Anatomy

1. Hour axis
2. Lane per oven: name, decks, temperature
3. Batch block: hatched proofing segment, solid bake segment, product, planned/actual qty, stage word
4. Planned batches dashed
5. Now line with time

## Sizes

| Size | Use |
| --- | --- |
| `default` | 64px lanes. |
| `touch` | 80px lanes, 15px names. |

## States

| State | Treatment |
| --- | --- |
| hover | Block `shadow-2`. |
| focus | Blocks are buttons; ring. |
| active | Selected: double ring in the stage colour; opens the batch card. |
| disabled | n/a |
| loading | Lanes with skeleton blocks. |
| error | Overlap warning: two batches in one deck at once get a `danger` outline. |
| read-only | n/a |
| skeleton | n/a |
| offline | Updates queue; blocks with pending changes show the `pending` pill in the detail. |

## Keyboard and screen readers

- **Keyboard:** Tab through blocks in time order; Enter selects.
- **ARIA:** Group per oven (`role=list`); each block's label reads product, qty, stage and times.

## Do and don't

- ✅ Plan from the SalesVsBakeChart: batches should land before peaks
- ❌ Rely on colour for stage: the word is in every block

## What you provide

`ovens` ({id,name,meta}), `batches` ({id, oven, product, qty, actual, unit, proofStart, bakeStart, bakeEnd, status?}), `now`, `startHour`, `endHour`, `selected`, `onSelect`, `density`.

## Code

```jsx
// window.Pidols (namespace) — React 18; load tokens.css + components/bundle.css
const P = window.Pidols;
<P.BakeBoard ovens={ovens} batches={batches} now={new Date()} startHour={3} endHour={12} selected={id} onSelect={open} density="touch" />
```

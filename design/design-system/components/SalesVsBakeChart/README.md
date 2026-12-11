# SalesVsBakeChart

Answers "did we bake at the right time?": hourly sales over hourly bake output, two aligned panels on one hour axis.

## Anatomy

1. Top panel: sold per hour (slot 1), same day last year (grey dashed), on-shelf count (slot 2)
2. Stock-out hours shaded `danger-bg` and labelled "Sold out"
3. Bottom panel: batches out of the oven (slot 5); planned batches outlined
4. "Now" line in `brand`
5. Note sentence with the fix

## States

| State | Treatment |
| --- | --- |
| hover | Hour band highlight + tooltip with all four numbers. |
| focus | n/a |
| active | n/a |
| disabled | n/a |
| loading | Skeleton panels. |
| error | n/a |
| read-only | n/a |
| skeleton | n/a |
| offline | Uses the tablet's local sales log; says "Local data". |

## Keyboard and screen readers

- **ARIA:** Summary label (peak, stock-out hours) + Table view.

## Do and don't

- ✅ Read it with the bake board: move a batch earlier when a stock-out precedes a peak
- ❌ Merge into one dual-axis chart

## What you provide

`hours`, `sales`, `salesLY`, `shelf`, `batches` ({hourIndex, qty, label, planned}), `now` (fractional hour index), `product`, `unit`.

## Code

```jsx
// window.Pidols (namespace) — React 18; load tokens.css + components/bundle.css
const P = window.Pidols;
<P.SalesVsBakeChart hours={[5,6,…,20]} sales={sold} salesLY={soldLY} shelf={onShelf} batches={[{ hourIndex: 0, qty: 600, label: 'Batch 1' }]} now={1.7} />
```

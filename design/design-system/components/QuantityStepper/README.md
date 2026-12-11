# QuantityStepper

Counts pieces, packs, trays or kilos with big ± targets, typed entry and keyboard steps.

**Use it for:** Yields, wastage, delivery counts, PO quantities.  

## Anatomy

1. − button
2. Numeric input (tabular, right-aligned)
3. Unit
4. + button

## Sizes

| Size | Use |
| --- | --- |
| `md` | Follows density. |
| `lg` | 64px tall, 28px digits: flour-dusted hands on the branch tablet. |

## States

| State | Treatment |
| --- | --- |
| hover | Buttons take `state-pressed`. |
| focus | Field border + ring in `focus-ring`. |
| active | Value updates immediately. |
| disabled | Whole control dimmed. |
| loading | n/a |
| error | Border `input-border-invalid`; message explains ("5 below plan: add a reason"). |
| read-only | Dashed border, buttons disabled (e.g. delivered qty from DR). |
| skeleton | Control-height block. |
| offline | Works; value queues. |

## Keyboard and screen readers

- **Keyboard:** ↑/↓ step, PageUp/PageDown step ×10, Home/End min/max, typing then Enter or blur commits.
- **ARIA:** `role="spinbutton"` with `aria-valuenow/min/max` and `aria-valuetext="24 packs"`. ± buttons are out of the Tab order (mouse/touch shortcuts).

## Do and don't

- ✅ Clamp to known limits (can't waste more than is on the shelf)
- ❌ Use for money (use `TextField` with ₱ prefix)

## What you provide

`label`, `value`/`onChange`, `min`, `max`, `step`, `unit`, `size`, `hint`, `error`, `readOnly`.

## Code

```jsx
// window.Pidols (namespace) — React 18; load tokens.css + components/bundle.css
const P = window.Pidols;
<P.QuantityStepper label="Actual yield" value={qty} onChange={setQty} unit="packs" size="lg" />
```

# OrderTracker

Where a customer's order is: a line that fills to the current step, which pulses gently.

**Use it for:** Order tracking in the Club app; any linear progress a customer waits on.  
**Not for:** Approval workflows with actors and SLAs (use `ApprovalTimeline`).

## Anatomy

1. Rail and fill (`ink`)
2. Dot per step: done (check), current (butter, pulsing), to do (outline)
3. Step name and one line of detail

## States

| State | Treatment |
| --- | --- |
| hover | n/a |
| focus | n/a |
| active | The fill grows to the current step on load; the current dot pulses. Under `prefers-reduced-motion: reduce` it shows its end state at once. |
| disabled | n/a |
| loading | n/a |
| error | Mark the failed step and say what happens next. |
| read-only | n/a |
| skeleton | Dots and lines. |
| offline | Last known step with the time it was updated. |

## Keyboard and screen readers

- **ARIA:** Ordered list; the current step has `aria-current="step"` and each step announces its state.

## Do and don't

- ✅ Give a time on the current step: "Out of the oven around 6:55 AM"
- ❌ Show more than six steps

## What you provide

`steps` (label, meta, status: done | current | todo), `label`.

## Code

```jsx
// window.Pidols (namespace) — React 18; load tokens.css + components/bundle.css
const P = window.Pidols;
<P.OrderTracker steps={[{ label: 'Order placed', meta: '9:14 PM', status: 'done' }, { label: 'Baking', meta: 'Out around 6:55 AM', status: 'current' }, { label: 'Picked up', status: 'todo' }]} />
```

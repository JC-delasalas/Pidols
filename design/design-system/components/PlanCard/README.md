# PlanCard

One subscription plan to choose; the featured plan sits on butter.

**Use it for:** Bread Club plans, any choose-one-of-three offer.  

## Anatomy

1. Name in Fraunces Black 28px + tag pill
2. Summary (what you get)
3. Perks
4. Price + period

## Variants

| Variant | Use |
| --- | --- |
| `featured` | `surface-butter` ground. The recommended or current plan. |

## States

| State | Treatment |
| --- | --- |
| hover | n/a |
| focus | 2px `focus-ring` outline with a 2px gap (`focus-ring-offset`); never removed. |
| active | Selected: 2px `ink` border (or `on-surface-butter` on the featured plan); press scales to 98.5%. |
| disabled | Not offered: remove it rather than disable. |
| loading | n/a |
| error | n/a |
| read-only | Show only the current plan. |
| skeleton | Card blocks. |
| offline | n/a |

## Keyboard and screen readers

- **Keyboard:** Tab to each card; Enter or Space chooses.
- **ARIA:** `role=radio` with `aria-checked`; wrap the set in `role=radiogroup` with a label.

## Do and don't

- ✅ Lead with what you get (boxes a month), then the perks
- ❌ Hide the price

## What you provide

`name`, `tag`, `summary`, `perks`, `price`, `per`, `selected`, `featured`, `onSelect`.

## Code

```jsx
// window.Pidols (namespace) — React 18; load tokens.css + components/bundle.css
const P = window.Pidols;
<div role="radiogroup" aria-label="Plans">{plans.map((p) => <P.PlanCard key={p.id} {...p} selected={v === p.id} onSelect={() => setV(p.id)} />)}</div>
```

# SegmentedControl

Switches between 2–5 views or modes of the same thing.

## Anatomy

1. Track
2. Thumb: one shape that slides to the chosen option (`duration-morph`, `ease-morph`)
3. Options: label (+icon)

## Variants

| Variant | Use |
| --- | --- |
| `neutral` | Default. |
| `tone` | Options may carry `tone: success \| danger \| neutral` (audit Pass / Fail / N/A) so the selected state reads at a glance. |
| `tone="brand"` | Pill track, `ink` thumb, `bg` label on the thumb. App screens (Pick up / Delivery, Monthly / Every 3 months). |

## Sizes

| Size | Use |
| --- | --- |
| `default` | Follows density. |
| `touch` | 44px options that fill the width. |

## States

| State | Treatment |
| --- | --- |
| hover | Label to `ink`. |
| focus | 2px `focus-ring` outline with a 2px gap (`focus-ring-offset`); never removed. |
| active | The thumb slides to the chosen option. Under `prefers-reduced-motion: reduce` it shows its end state at once. |
| disabled | Whole control at `opacity-disabled`. |
| loading | n/a |
| error | n/a |
| read-only | Show only the selected label. |
| skeleton | Pill block. |
| offline | Unchanged. |

## Keyboard and screen readers

- **Keyboard:** Tab to the group, arrows move and select (roving tabindex).
- **ARIA:** `role="radiogroup"` with `role="radio"` options and `aria-checked`.

## Do and don't

- ✅ Period switches (Today / Week / Month), density, chart view
- ❌ Use as primary navigation (use `Tabs`)

## What you provide

`label`, `options` ({value,label,icon,tone}), `value`/`onChange`, `size`.

## Code

```jsx
// window.Pidols (namespace) — React 18; load tokens.css + components/bundle.css
const P = window.Pidols;
<P.SegmentedControl label="Period" value={p} onChange={setP} options={[{ value: 'day', label: 'Today' }, { value: 'mtd', label: 'Month' }]} />
```

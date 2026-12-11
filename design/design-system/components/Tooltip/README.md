# Tooltip

A short explanation on hover or keyboard focus.

**Use it for:** Metric definitions, icon-button names, why an action is locked.  
**Not for:** Anything the user must read to finish a task.

## Anatomy

1. `tooltip-bg` bubble, `radius-sm`
2. Text ≤ 2 lines

## States

| State | Treatment |
| --- | --- |
| hover | Opens after 400 ms. |
| focus | Opens immediately. |
| active | n/a |
| disabled | Wrap disabled actions in `Can` so they stay focusable. |
| loading | n/a |
| error | n/a |
| read-only | n/a |
| skeleton | n/a |
| offline | n/a |

## Keyboard and screen readers

- **Keyboard:** Esc closes.
- **ARIA:** `role="tooltip"`, referenced from the trigger with `aria-describedby`. Stays open while hovered (WCAG 1.4.13).

## Do and don't

- ✅ "Sell-through = sold ÷ baked, same day"
- ❌ Interactive content inside (use `Popover`)

## What you provide

`content`, one focusable child, `side`.

## Code

```jsx
// window.Pidols (namespace) — React 18; load tokens.css + components/bundle.css
const P = window.Pidols;
<P.Tooltip content="Sell-through = sold ÷ baked, same day"><P.IconButton icon="info" label="About sell-through" /></P.Tooltip>
```

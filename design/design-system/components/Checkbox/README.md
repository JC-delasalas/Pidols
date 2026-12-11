# Checkbox

Independent on/off choices, with an indeterminate state for partial selection.

## Anatomy

1. 18px box (24px in touch)
2. Check or dash in `control-checked-fg` on `control-checked-bg`
3. Label and optional description

## Sizes

| Size | Use |
| --- | --- |
| `default` | 18px. |
| `touch` | 24px box, 44px row. |

## States

| State | Treatment |
| --- | --- |
| hover | Border `input-border-hover`. |
| focus | 2px `focus-ring` outline with a 2px gap (`focus-ring-offset`); never removed. |
| active | Check animates in (`duration-fast`). |
| disabled | Sunken fill, `ink-disabled` label. |
| loading | n/a |
| error | Box border `danger-fg`; message below the group. |
| read-only | Render as a disabled checkbox plus text "Locked". |
| skeleton | 18px square + label bar. |
| offline | Unchanged. |

## Keyboard and screen readers

- **Keyboard:** Space toggles.
- **ARIA:** Native `<input type="checkbox">`; `indeterminate` set via the DOM; description linked with `aria-describedby`.

## Do and don't

- ✅ Positive labels: "Include day-old sales"
- ❌ Use for actions that apply instantly (use `Switch`)

## What you provide

`label`, `description`, `checked`/`onChange(checked)`, `indeterminate`, `disabled`, `error`, `size`.

## Code

```jsx
// window.Pidols (namespace) — React 18; load tokens.css + components/bundle.css
const P = window.Pidols;
<P.Checkbox label="All Batangas branches" checked={all} indeterminate={some} onChange={setAll} />
```

# IconButton

A square button with only an icon; always carries an accessible label.

**Use it for:** Toolbars, row actions (`ellipsis`), close buttons, print.  
**Not for:** Primary actions: they need words.

## Anatomy

1. Square container (same height as `Button` size)
2. Icon 16/20/24px
3. Optional count badge (`action-primary` dot with number)

## Variants

| Variant | Use |
| --- | --- |
| `ghost` | Default. Toolbars and table rows. |
| `secondary` | Outlined, when it must stand alone on a busy surface. |

## Sizes

| Size | Use |
| --- | --- |
| `sm` | 28px |
| `md` | 36px |
| `lg` | 48px. Touch density forces a 44px minimum. |

## States

| State | Treatment |
| --- | --- |
| hover | `button-ghost-bg-hover` fill. |
| focus | 2px `focus-ring` outline with a 2px gap (`focus-ring-offset`); never removed. |
| active | `state-pressed` fill. |
| disabled | `ink-disabled` icon. |
| loading | Swap to `Spinner` inside the same square. |
| error | n/a |
| read-only | Hide. |
| skeleton | Square `Skeleton` with `radius-md`. |
| offline | Unchanged. |

## Keyboard and screen readers

- **Keyboard:** Enter / Space.
- **ARIA:** `label` becomes `aria-label`; pair with a `Tooltip` showing the same words on hover and focus. Badge count is announced in the label ("Notifications, 4 unread").

## Do and don't

- ✅ Label says the action and object: "More actions for STB-01"
- ❌ Use an icon whose meaning isn't obvious without a tooltip for a destructive action

## What you provide

`icon`, `label` (required), `variant`, `size`, `badge`.

## Code

```jsx
// window.Pidols (namespace) — React 18; load tokens.css + components/bundle.css
const P = window.Pidols;
<P.IconButton icon="printer" label="Print production sheet" />
```

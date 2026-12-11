# Popover

A non-modal panel anchored to a trigger for quick edits and pickers.

## Anatomy

1. Trigger
2. Panel: `surface-raised`, `radius-lg`, `shadow-2`
3. Optional title
4. Content (fields, actions)

## States

| State | Treatment |
| --- | --- |
| hover | n/a |
| focus | First field gets focus on open. |
| active | n/a |
| disabled | n/a |
| loading | n/a |
| error | n/a |
| read-only | n/a |
| skeleton | n/a |
| offline | Same as the content inside. |

## Keyboard and screen readers

- **Keyboard:** Enter/Space toggles; Esc closes and returns focus to the trigger; click outside closes.
- **ARIA:** Trigger `aria-haspopup="dialog"`, `aria-expanded`, `aria-controls`; panel `role="dialog"` labelled by its title.

## Do and don't

- ✅ Keep to one small task
- ❌ Nest popovers
- ❌ Put destructive confirmations in one (use `Modal`)

## What you provide

`trigger`, `title`, `children` (node or `close => node`), `open`/`onOpenChange`, `align`, `width`.

## Code

```jsx
// window.Pidols (namespace) — React 18; load tokens.css + components/bundle.css
const P = window.Pidols;
<P.Popover title="Freshness window" trigger={<P.Button variant="secondary">Edit window</P.Button>}>{(close) => …}</P.Popover>
```

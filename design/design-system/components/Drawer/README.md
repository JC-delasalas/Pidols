# Drawer

A side sheet for detail and edit without leaving the list.

## Anatomy

1. Scrim
2. Sheet from the right (or left), `shadow-3`
3. Header: title, subtitle, close
4. Scrolling body
5. Sticky footer actions

## Sizes

| Size | Use |
| --- | --- |
| `width` | 360–560px; full width below `bp-md`. |

## States

| State | Treatment |
| --- | --- |
| hover | n/a |
| focus | Trapped inside; returns to the row on close. |
| active | n/a |
| disabled | n/a |
| loading | Skeleton body. |
| error | Inline banner. |
| read-only | n/a |
| skeleton | n/a |
| offline | As `Modal`. |

## Keyboard and screen readers

- **Keyboard:** Esc closes.
- **ARIA:** `role="dialog"`, `aria-modal`, labelled by the title.

## Do and don't

- ✅ Open from a table row to edit that record
- ❌ Open a drawer from a drawer

## What you provide

`open`, `onClose`, `title`, `subtitle`, `children`, `footer`, `side`, `width`.

## Code

```jsx
// window.Pidols (namespace) — React 18; load tokens.css + components/bundle.css
const P = window.Pidols;
<P.Drawer open={!!batch} onClose={close} title="Batch B-0413" footer={…}>…</P.Drawer>
```

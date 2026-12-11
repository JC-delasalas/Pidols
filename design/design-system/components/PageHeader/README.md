# PageHeader

The top of a page: eyebrow, Fraunces title, one line of context and the page's actions.

## Anatomy

1. Breadcrumbs (optional)
2. Eyebrow (`overline`, `ink-brand`)
3. Title (`display-m`)
4. Description (`ink-muted`, ≤ 72ch)
5. Actions (right)
6. Meta row (status, agreement, IDs)

## States

| State | Treatment |
| --- | --- |
| hover | n/a |
| focus | n/a |
| active | n/a |
| disabled | n/a |
| loading | Title stays; meta row skeleton. |
| error | n/a |
| read-only | n/a |
| skeleton | n/a |
| offline | n/a |

## Keyboard and screen readers

- **ARIA:** Title is the page's `<h1>`.

## Do and don't

- ✅ Put the date or scope in the eyebrow
- ❌ More than three actions (move the rest to a `Menu`)

## What you provide

`eyebrow`, `title`, `description`, `actions`, `meta`, `breadcrumbs`.

## Code

```jsx
// window.Pidols (namespace) — React 18; load tokens.css + components/bundle.css
const P = window.Pidols;
<P.PageHeader eyebrow="Royalty statement" title="November 2026" description="3 branches · due 15 Dec 2026" actions={…} />
```

# EmptyState

What to show when there's nothing to show: first use, no results, error, offline, no access, or all done.

## Variants

| Variant | Use |
| --- | --- |
| `first-use` | `croissant`, brand tint, primary action. |
| `no-results` | `search`, neutral, clear-filters action. |
| `error` | `triangle-alert`, danger tint, retry; `role=alert`. |
| `offline` | `wifi-off`, warning tint. |
| `no-access` | `lock`, says who to ask. |
| `done` | `circle-check`, success tint: a small celebration. |

## Sizes

| Size | Use |
| --- | --- |
| `default` | Page-level, Fraunces title. |
| `compact` | Inside cards and tables. |

## States

| State | Treatment |
| --- | --- |
| hover | n/a |
| focus | n/a |
| active | n/a |
| disabled | n/a |
| loading | n/a |
| error | n/a |
| read-only | n/a |
| skeleton | n/a |
| offline | n/a |

## Keyboard and screen readers

- **ARIA:** Title is an `<h3>`; error variant is announced.

## Do and don't

- ✅ Say what happened, why, and the next step
- ✅ Taglish where it's natural: "All batches logged. Salamat!"
- ❌ Illustrations or mascots for errors

## What you provide

`kind`, `title`, `description`, `action`, `secondaryAction`, `icon`, `compact`.

## Code

```jsx
// window.Pidols (namespace) — React 18; load tokens.css + components/bundle.css
const P = window.Pidols;
<P.EmptyState kind="no-results" title="No branches match" description="Try another area or clear the status filter." action={<P.Button>Clear filters</P.Button>} />
```

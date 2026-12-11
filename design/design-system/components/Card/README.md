# Card

The default container: optional eyebrow, title, actions, body and footer.

## Variants

| Variant | Use |
| --- | --- |
| `default` | `surface`, `border`, `radius-lg`, `shadow-1`. |
| `interactive` | Whole card clickable; hover raises to `shadow-2`. |
| `selected` | `brand` border + ring; pair with a check or `aria-pressed`. |
| `flush` | `padding="none"` for tables and charts edge to edge. |

## States

| State | Treatment |
| --- | --- |
| hover | Interactive cards only. |
| focus | Interactive cards: ring on the card. |
| active | n/a |
| disabled | n/a |
| loading | Skeleton body, header stays. |
| error | `EmptyState kind=error compact` in the body. |
| read-only | n/a |
| skeleton | n/a |
| offline | Footer: "Cached 6:41 AM". |

## Keyboard and screen readers

- **ARIA:** `<section>` with an `<h3>` title by default; set `as` and `headingLevel` to fit the page outline.

## Do and don't

- ✅ One idea per card
- ❌ Cards inside cards
- ❌ Coloured left-border accents

## What you provide

`title`, `eyebrow`, `subtitle`, `actions`, `children`, `footer`, `interactive`, `selected`, `padding`, `as`, `headingLevel`.

## Code

```jsx
// window.Pidols (namespace) — React 18; load tokens.css + components/bundle.css
const P = window.Pidols;
<P.Card eyebrow="Today · STB-01" title="Freshness on the shelf" actions={…} footer={…}>…</P.Card>
```

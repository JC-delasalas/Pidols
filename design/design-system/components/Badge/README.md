# Badge

A count or a one-word neutral label beside a name.

**Use it for:** Unread counts, nav counts, "Kiosk", "Company-owned".  
**Not for:** Lifecycle states (use `StatusPill`).

## Variants

| Variant | Use |
| --- | --- |
| `neutral` | `neutral-bg` / `neutral-fg`. |
| `brand` | Counts that need attention. |
| `accent / highlight` | Promo and new-item markers. |
| `success / warning / danger / info` | Short qualifiers in tables. |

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
| skeleton | 20px pill block. |
| offline | Counts may be stale; the page-level sync indicator says so. |

## Keyboard and screen readers

- **ARIA:** Counts are included in the parent's accessible name ("Branches, 22").

## Do and don't

- ✅ 99+ for large counts
- ❌ Colour alone for meaning

## What you provide

`children` or `count`, `tone`.

## Code

```jsx
// window.Pidols (namespace) — React 18; load tokens.css + components/bundle.css
const P = window.Pidols;
<P.Badge count={4} tone="brand" />  <P.Badge>Kiosk</P.Badge>
```

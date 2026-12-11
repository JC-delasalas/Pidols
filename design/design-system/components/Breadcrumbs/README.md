# Breadcrumbs

Shows where a page sits in the hierarchy.

## States

| State | Treatment |
| --- | --- |
| hover | Underline. |
| focus | 2px `focus-ring` outline with a 2px gap (`focus-ring-offset`); never removed. |
| active | n/a |
| disabled | n/a |
| loading | n/a |
| error | n/a |
| read-only | n/a |
| skeleton | n/a |
| offline | n/a |

## Keyboard and screen readers

- **ARIA:** `<nav aria-label="Breadcrumb">`, ordered list, `aria-current="page"` on the last item.

## Do and don't

- ✅ Mirror the scope: Branches › South Luzon › Sto. Tomas – Poblacion
- ❌ Repeat the page title twice

## What you provide

`items` ({label, href}).

## Code

```jsx
// window.Pidols (namespace) — React 18; load tokens.css + components/bundle.css
const P = window.Pidols;
<P.Breadcrumbs items={[{ label: 'Branches', href: '/branches' }, { label: 'STB-01' }]} />
```

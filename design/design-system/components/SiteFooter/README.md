# SiteFooter

The website footer on `surface-oven`: logo, a one-line promise, three link columns, the legal line.

## Anatomy

1. The `Logo` atom (badge, 160px) + tagline in Fraunces
2. Up to three link columns
3. Legal line under a hairline

## States

| State | Treatment |
| --- | --- |
| hover | Links go from `on-surface-oven-muted` to `on-surface-oven`. |
| focus | 2px `focus-ring` outline with a 2px gap (`focus-ring-offset`); never removed. |
| active | n/a |
| disabled | n/a |
| loading | n/a |
| error | n/a |
| read-only | n/a |
| skeleton | n/a |
| offline | n/a |

## What you provide

`logoSrc`, `homeHref` (links the logo home), `tagline`, `columns`, `legal`.

## Code

```jsx
// window.Pidols (namespace) — React 18; load tokens.css + components/bundle.css
const P = window.Pidols;
<P.SiteFooter logoSrc={logoCutout} tagline="Mainit pa. Every morning, in every branch." columns={cols} legal="© 2026 Pidol's Bakeshop." />
```

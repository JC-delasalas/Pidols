# SiteHeader

The website header: cut-out logo, five links, sign in and the one red call to action.

## Anatomy

1. The `Logo` atom: half-body mascot badge (`pidols-mascot-badge.png`, 132px, no box), overhanging the bar onto the photo
2. Links with an underline that grows on hover
3. Actions: Sign in link + `Button variant=brand shape=pill`

## Variants

| Variant | Use |
| --- | --- |
| `tone=overlay` | On a hero photo; text in `on-surface-oven`. |
| `tone=solid` | On `bg`; smaller logo, no shadow. |

## States

| State | Treatment |
| --- | --- |
| hover | Link underline grows from the centre (`oven-accent`). |
| focus | 2px `focus-ring` outline with a 2px gap (`focus-ring-offset`); never removed. |
| active | n/a |
| disabled | n/a |
| loading | n/a |
| error | n/a |
| read-only | n/a |
| skeleton | n/a |
| offline | n/a |

## Keyboard and screen readers

- **ARIA:** `<header>` with a labelled `<nav>`.

## Do and don't

- ✅ Keep to five links
- ❌ Put more than one filled button in the header

## What you provide

`logoSrc`, `links`, `signIn` and `cta` (`{ label, href }`, usable from canvas markup), or `actions` (React nodes), `tone`, `homeHref`.

## Code

```jsx
// window.Pidols (namespace) — React 18; load tokens.css + components/bundle.css
const P = window.Pidols;
<P.SiteHeader logoSrc={logoCutout} links={links} actions={<P.Button variant="brand" shape="pill">Become a franchisee</P.Button>} />
```

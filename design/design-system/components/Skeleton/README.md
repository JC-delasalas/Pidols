# Skeleton

Placeholder blocks shaped like the content that is loading.

**Use it for:** First load of cards, tables, KPI tiles (> 300 ms).  
**Not for:** Refreshes of data already on screen (keep the old data, show a spinner in the header).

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

- **ARIA:** `aria-hidden`; the container sets `aria-busy="true"`.

## Do and don't

- ✅ Match the real layout so nothing jumps
- ❌ Animate under `prefers-reduced-motion` (the pulse stops)

## What you provide

`width`, `height`, `radius`, `lines`.

## Code

```jsx
// window.Pidols (namespace) — React 18; load tokens.css + components/bundle.css
const P = window.Pidols;
<P.Skeleton lines={4} />
<P.KpiTile label="Net sales" loading />
```

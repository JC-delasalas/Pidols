# KpiTile

A headline number with its change versus last year, a sparkline and progress to target.

## Anatomy

1. Overline label + info tooltip (definition)
2. Value (`num-xl`, tabular)
3. Sparkline (current solid, last year dashed grey)
4. Delta: arrow icon + signed value + comparison label; green when good, red when bad *by meaning*
5. Progress to target with a 100% marker
6. Footnote

## Sizes

| Size | Use |
| --- | --- |
| `sm` | 22px value: secondary metrics. |
| `md` | 28px: default. |
| `lg` | 40px: one hero metric. |

## States

| State | Treatment |
| --- | --- |
| hover | Clickable tiles raise to `shadow-2`. |
| focus | Clickable tiles show the ring. |
| active | n/a |
| disabled | n/a |
| loading | Skeleton value and delta. |
| error | Value "—" and footnote "Couldn't load" with retry link. |
| read-only | n/a |
| skeleton | n/a |
| offline | `state="stale"`: sunken fill and a "cached" chip with the time. |

## Keyboard and screen readers

- **ARIA:** Delta adds hidden "(favourable)/(unfavourable)" so meaning never rests on colour. Sparkline has a text label.

## Do and don't

- ✅ `goodWhen="down"` for Wastage %, Food cost %, Labor %, Stock-out hours
- ✅ Use `format.pts` for changes in a percentage
- ❌ Show a % change of a %: 4.1% → 4.7% is "+0.6 pts", not "+14.6%"

## What you provide

`label`, `value` (pre-formatted), `delta` (number), `deltaFormat`, `deltaLabel`, `goodWhen`, `spark`, `sparkCompare`, `target` (ratio), `targetLabel`, `info`, `footnote`, `loading`, `state`, `onClick`, `size`.

## Code

```jsx
// window.Pidols (namespace) — React 18; load tokens.css + components/bundle.css
const P = window.Pidols;
<P.KpiTile label="Wastage" value="4.1%" delta={-0.006} deltaFormat={P.format.pts} goodWhen="down" spark={wk} />
```

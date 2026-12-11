# DensityModes

The same components at the three densities. Set `data-density` on any container; every component reads `--ph-control-h`, `--ph-row-h`, `--ph-pad-x` and `--ph-font`.

## Variants

| Variant | Use |
| --- | --- |
| `compact` | 28px controls, 32px rows, 13px text: HQ analysts with large tables. |
| `comfortable` | 36px controls, 44px rows, 14px text: default desktop. |
| `touch` | 48px controls, 56px rows, 16px text, 44px minimum targets: branch tablet and mobile. |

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

- **ARIA:** Touch density never drops a hit area below `touch-target-min` (44px).

## Do and don't

- ✅ Default the branch tablet and mobile app to touch; let HQ users pick compact
- ❌ Mix densities inside one card

## What you provide

A container with `data-density`.

## Code

```jsx
// window.Pidols (namespace) — React 18; load tokens.css + components/bundle.css
const P = window.Pidols;
<div data-density="compact">…</div>
```

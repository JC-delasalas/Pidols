# ProgressBar

Determinate progress, or progress to a target with a 100% marker.

## Variants

| Variant | Use |
| --- | --- |
| `brand` | Uploads, onboarding. |
| `success / warning / danger` | Progress to target: ≥100% / 90–99% / <90%. |

## Sizes

| Size | Use |
| --- | --- |
| `sm` | 6px |
| `md` | 8px |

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
| skeleton | Track only. |
| offline | n/a |

## Keyboard and screen readers

- **ARIA:** `role="progressbar"` with value, min, max and a label that includes the meaning ("108% of target").

## Do and don't

- ✅ Show the number beside it when it matters
- ❌ Use for indeterminate waits (use `Spinner`)

## What you provide

`value`, `max`, `marker`, `tone`, `label`, `showValue`, `size`.

## Code

```jsx
// window.Pidols (namespace) — React 18; load tokens.css + components/bundle.css
const P = window.Pidols;
<P.ProgressBar value={108} max={150} marker={100} tone="success" label="108% of target" />
```

# HeroStat

The one number that matters on a screen, big, counting up, with up to three comparisons under a rule.

**Use it for:** Sales so far today (branch app), points (Club app), pre-orders to pack.  
**Not for:** Dashboards with many equal numbers (use `KpiTile`).

## Anatomy

1. Label in the ground's accent
2. Value: Fraunces Black 56px with `CountUp`
3. Comparisons: label + value, good in green, bad in coral

## Variants

| Variant | Use |
| --- | --- |
| `tone=oven` | `surface-oven`. Default. |
| `tone=butter` | `surface-butter`. |

## States

| State | Treatment |
| --- | --- |
| hover | n/a |
| focus | n/a |
| active | Value counts up once. Under `prefers-reduced-motion: reduce` it shows its end state at once. |
| disabled | n/a |
| loading | Show the label and a `Skeleton` for the value. |
| error | "Couldn't load today's sales" with a retry link. |
| read-only | n/a |
| skeleton | Card in its ground. |
| offline | Last synced value with the time beside the label. |

## Do and don't

- ✅ One per screen, at the top
- ❌ Use colour alone for good or bad: pair it with + or −

## What you provide

`label`, `value`, `format`, `comparisons`, `tone`.

## Code

```jsx
// window.Pidols (namespace) — React 18; load tokens.css + components/bundle.css
const P = window.Pidols;
<P.HeroStat label="Sales so far today" value={12480} format={peso} comparisons={[{ label: 'vs last Friday', value: '+7.0%', tone: 'good' }]} />
```

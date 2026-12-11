# Banner

A page- or section-level message that stays until the situation changes.

**Use it for:** Offline, overdue payment, stock-out risk, policy change.  
**Not for:** Confirming an action (use `Toast`).

## Anatomy

1. Icon
2. Title (bold) + body
3. Optional action
4. Optional dismiss

## Variants

| Variant | Use |
| --- | --- |
| `info` |  |
| `success` |  |
| `warning` |  |
| `danger` | `role=alert`. |
| `offline` | Warning palette with `wifi-off`. |
| `brand` | Announcements. |

## States

| State | Treatment |
| --- | --- |
| hover | n/a |
| focus | Action and dismiss buttons only. |
| active | n/a |
| disabled | n/a |
| loading | n/a |
| error | n/a |
| read-only | n/a |
| skeleton | n/a |
| offline | Use the offline variant once per page, at the top. |

## Keyboard and screen readers

- **ARIA:** `role="status"` (polite) or `role="alert"` for danger.

## Do and don't

- ✅ Say what happened and what to do: "12 entries saved on this tablet and will sync automatically."
- ❌ Stack more than two banners

## What you provide

`tone`, `title`, `children`, `action`, `onDismiss`.

## Code

```jsx
// window.Pidols (namespace) — React 18; load tokens.css + components/bundle.css
const P = window.Pidols;
<P.Banner tone="offline" title="You're offline">12 wastage entries are saved on this tablet.</P.Banner>
```

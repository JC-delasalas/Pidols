# SyncIndicator

Says where the data is: saved, syncing, offline with pending changes, in conflict or failed.

## Anatomy

1. Pill with icon
2. State word
3. Detail: pending count or last-synced time
4. Action (Retry / Review)

## Variants

| Variant | Use |
| --- | --- |
| `online` | `success` palette: "All changes saved · Last synced 6:41 AM" |
| `syncing` | `info`, spinning icon, items left |
| `offline` | `sync-offline-*`: "12 changes saved on this tablet" |
| `conflict` | `danger`, Review opens the conflict drawer |
| `error` | `danger`, Retry |

## States

| State | Treatment |
| --- | --- |
| hover | n/a |
| focus | Only the action button. |
| active | n/a |
| disabled | n/a |
| loading | n/a |
| error | n/a |
| read-only | n/a |
| skeleton | n/a |
| offline | This is the offline state. |

## Keyboard and screen readers

- **ARIA:** `role="status"`, `aria-live="polite"`: changes are announced once, not every second.

## Do and don't

- ✅ Keep it in the header on every screen of the branch tablet
- ❌ Show a spinner without saying what is syncing

## What you provide

`state`, `pending`, `lastSynced`, `onRetry`, `onResolve`, `compact`.

## Code

```jsx
// window.Pidols (namespace) — React 18; load tokens.css + components/bundle.css
const P = window.Pidols;
<P.SyncIndicator state="offline" pending={12} />
```

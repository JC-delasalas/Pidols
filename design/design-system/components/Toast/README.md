# Toast

A short confirmation after an action, with undo where possible.

## Anatomy

1. `toast-bg` card, `shadow-4`
2. Tone icon in `inverse-*`
3. Title + one line
4. Action (Undo / Retry / Open)
5. Dismiss

## Variants

| Variant | Use |
| --- | --- |
| `success` | Auto-hides after 5 s. |
| `info` | Auto-hides after 5 s. |
| `offline` | "Saved on this tablet". |
| `danger` | Stays until dismissed; `role=alert`. |

## States

| State | Treatment |
| --- | --- |
| hover | Pauses the auto-hide timer. |
| focus | Pauses the timer; action reachable by keyboard. |
| active | n/a |
| disabled | n/a |
| loading | n/a |
| error | n/a |
| read-only | n/a |
| skeleton | n/a |
| offline | Offline toasts replace success toasts for queued writes. |

## Keyboard and screen readers

- **Keyboard:** F6 (or the region shortcut) moves focus to the toast region; Esc dismisses the focused toast.
- **ARIA:** `Toaster` is an `aria-live="polite"` region; danger toasts use `role="alert"`.

## Do and don't

- ✅ "Batch B-0412 marked Ready" with Undo
- ❌ Put the only copy of an error in a toast that disappears

## What you provide

`tone`, `title`, `description`, `action`, `onDismiss`. Place one `Toaster` per app.

## Code

```jsx
// window.Pidols (namespace) — React 18; load tokens.css + components/bundle.css
const P = window.Pidols;
<P.Toaster>
  <P.Toast tone="success" title="Batch B-0412 marked Ready" action={{ label: 'Undo', onClick: undo }} />
</P.Toaster>
```

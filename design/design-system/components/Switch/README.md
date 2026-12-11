# Switch

Turns a setting on or off immediately.

## Anatomy

1. Track 36×20 (52×30 touch)
2. Thumb with a check when on
3. Label + optional description

## States

| State | Treatment |
| --- | --- |
| hover | n/a |
| focus | 2px `focus-ring` outline with a 2px gap (`focus-ring-offset`); never removed. |
| active | Thumb slides (`duration-base`). |
| disabled | `opacity-disabled`. |
| loading | Spinner in the thumb while saving; `aria-busy`. |
| error | Revert to the previous position and show a toast. |
| read-only | Disabled with "Set by HQ" description. |
| skeleton | Pill block. |
| offline | Setting queues; description says "Applies when synced". |

## Keyboard and screen readers

- **Keyboard:** Space or Enter toggles.
- **ARIA:** `<button role="switch" aria-checked>`, labelled by its visible label.

## Do and don't

- ✅ Labels describe the on state: "Accept GCash"
- ❌ Use inside forms that need a Save button (use `Checkbox`)

## What you provide

`label`, `description`, `checked`/`onChange`, `loading`, `disabled`, `size`.

## Code

```jsx
// window.Pidols (namespace) — React 18; load tokens.css + components/bundle.css
const P = window.Pidols;
<P.Switch label="Accept GCash" checked={on} onChange={setOn} description="Applies to all counters at STB-01" />
```

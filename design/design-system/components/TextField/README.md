# TextField

Single- or multi-line text entry with label, hint and error.

## Anatomy

1. Label (13px/600, above)
2. Required asterisk in `danger-fg` or "(optional)"
3. Field: `input-bg`, `input-border`, `radius-md`
4. Optional icon, prefix (₱) or suffix (pcs)
5. Hint or error below; error replaces hint

## Variants

| Variant | Use |
| --- | --- |
| `text` | Default. |
| `multiline` | `multiline` + `rows`: findings, notes. |
| `affix` | `prefix="₱"` for money, `suffix="pcs"` for units. |

## Sizes

| Size | Use |
| --- | --- |
| `sm` | 28px, filter bars. |
| `md` | Follows density. |
| `touch` | 48px, 16px text: tablet and mobile. |

## States

| State | Treatment |
| --- | --- |
| hover | Border `input-border-hover`. |
| focus | Border and 1px ring in `focus-ring`. |
| active | As focus. |
| disabled | `input-bg-readonly`, `ink-disabled`, no hover. |
| loading | Inline 14px spinner after the value (async validation). |
| error | `input-border-invalid`, `aria-invalid`, message with icon in `danger-fg` says how to fix. |
| read-only | Dashed `border-strong`, `input-bg-readonly`, lock icon. Value stays selectable. |
| skeleton | Label bar + 36px block. |
| offline | Editable; value is queued. Show the row-level pending marker, not a field error. |

## Keyboard and screen readers

- **Keyboard:** Standard text editing. Enter submits single-line forms.
- **ARIA:** `<label for>`, `aria-describedby` points at hint or error, `aria-invalid` when in error, `required` when required.

## Do and don't

- ✅ Validate on blur, not on every keystroke
- ✅ Error text tells the fix: "TIN needs 12 digits: 000-000-000-000"
- ❌ Placeholder as the only label
- ❌ Red text without an icon

## What you provide

`label`, `value`/`onChange` (or uncontrolled), `hint`, `error`, `required`, `optional`, `prefix`, `suffix`, `icon`, `loading`, `readOnly`, `disabled`, `multiline`, `size`.

## Code

```jsx
// window.Pidols (namespace) — React 18; load tokens.css + components/bundle.css
const P = window.Pidols;
<P.TextField label="Monthly sales target" prefix="₱" inputMode="decimal" />
<P.TextField label="TIN" error="TIN needs 12 digits: 000-000-000-000" />
```

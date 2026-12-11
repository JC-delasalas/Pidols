# Select

Native dropdown for short, known lists.

**Use it for:** Up to ~15 options that don't need search: branch type, payment method, oven.  
**Not for:** Branches, products, suppliers (use `Combobox`).

## Anatomy

1. Label
2. Native `<select>` styled as a field
3. Chevron

## States

| State | Treatment |
| --- | --- |
| hover | `input-border-hover`. |
| focus | `focus-ring` border + ring. |
| active | Native list. |
| disabled | As `TextField`. |
| loading | Disable and show "Loading…" as the placeholder option. |
| error | As `TextField`. |
| read-only | Rendered disabled with the read-only fill. |
| skeleton | 36px block. |
| offline | Options come from the cached list. |

## Keyboard and screen readers

- **Keyboard:** Native: arrows, type-to-select, Alt+↓ opens.
- **ARIA:** Native semantics; label via `<label for>`.

## Do and don't

- ✅ Use a placeholder option only when there's no sensible default
- ❌ Use for yes/no (use `Switch` or `RadioGroup`)

## What you provide

`label`, `options` (strings, {value,label}, or groups), `value`/`onChange(value)`, `placeholder`, `error`, `disabled`, `readOnly`.

## Code

```jsx
// window.Pidols (namespace) — React 18; load tokens.css + components/bundle.css
const P = window.Pidols;
<P.Select label="Branch type" options={['Kiosk', 'Inline', 'Standalone']} defaultValue="Standalone" />
```

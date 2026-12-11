# RadioGroup

One choice from 2–5 options that should all stay visible.

## Anatomy

1. Legend
2. Radio dot + label + optional description per option

## Variants

| Variant | Use |
| --- | --- |
| `vertical` | Default. |
| `horizontal` | Short labels like Pass / Fail / N/A. |

## States

| State | Treatment |
| --- | --- |
| hover | Dot border `input-border-hover`. |
| focus | Ring on the dot. |
| active | Dot fills `control-checked-bg`. |
| disabled | Per option or whole group. |
| loading | n/a |
| error | Message under the group in `danger-fg`. |
| read-only | Show only the chosen value as text. |
| skeleton | Rows of dot + bar. |
| offline | Unchanged. |

## Keyboard and screen readers

- **Keyboard:** Tab enters the group, arrows move and select.
- **ARIA:** `<fieldset>` + `<legend>`, native radios sharing a `name`.

## Do and don't

- ✅ Pre-select the most common safe choice
- ❌ More than 5 options (use `Select`)

## What you provide

`label`, `options`, `value`/`onChange`, `orientation`, `error`, `disabled`.

## Code

```jsx
// window.Pidols (namespace) — React 18; load tokens.css + components/bundle.css
const P = window.Pidols;
<P.RadioGroup label="Royalty basis" defaultValue="net" options={[{ value: 'gross', label: 'Gross sales' }, { value: 'net', label: 'Net sales' }]} />
```

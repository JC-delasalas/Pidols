# ChipGroup

Single choice among a few filters, as pills; a dark block slides to the chosen chip.

**Use it for:** Filtering a menu or list by category on the website.  
**Not for:** More than 6 options (use `Select`), multiple choice (use `FilterChip`).

## Anatomy

1. Thumb that travels (`duration-morph`, `ease-morph`)
2. Pill chips with a 1.5px outline

## States

| State | Treatment |
| --- | --- |
| hover | Nothing moves; the cursor changes. |
| focus | 2px `focus-ring` outline with a 2px gap (`focus-ring-offset`); never removed. |
| active | Thumb slides, label colour cross-fades to butter. Under `prefers-reduced-motion: reduce` it shows its end state at once. |
| disabled | n/a |
| loading | n/a |
| error | n/a |
| read-only | n/a |
| skeleton | Pills at 44px. |
| offline | n/a |

## Keyboard and screen readers

- **Keyboard:** Tab to each chip; Enter or Space chooses.
- **ARIA:** `role=radiogroup` with `role=radio` chips and `aria-checked`.

## Do and don't

- ✅ Put it on `surface-butter`, beside or under the section heading
- ✅ Start with an "Everything" option
- ❌ Use it as navigation between pages

## What you provide

`label`, `options`, `value`, `onChange`.

## Code

```jsx
// window.Pidols (namespace) — React 18; load tokens.css + components/bundle.css
const P = window.Pidols;
<P.ChipGroup label="Show" value={cat} onChange={setCat} options={[{ value: 'all', label: 'Everything' }, { value: 'breads', label: 'Breads' }]} />
```

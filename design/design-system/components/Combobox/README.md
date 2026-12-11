# Combobox

Searchable single-select for long lists such as branches, products and suppliers.

## Anatomy

1. Label
2. Input with search icon
3. Listbox (`surface-raised`, `shadow-2`)
4. Option: label + meta (code) + check when selected
5. Empty message with a hint

## States

| State | Treatment |
| --- | --- |
| hover | Option gets `state-hover` and the active bar. |
| focus | Input ring; active option tracked with `aria-activedescendant`. |
| active | Enter commits. |
| disabled | As `TextField`. |
| loading | Spinner in the field and "Searching…" row while remote results load. |
| error | As `TextField`. |
| read-only | Render the selected label as read-only text field. |
| skeleton | 36px block. |
| offline | Searches the cached list; remote-only results show "Connect to search all branches". |

## Keyboard and screen readers

- **Keyboard:** Type to filter. ↓/↑ move, Enter selects, Esc closes (second Esc clears the query).
- **ARIA:** WAI-ARIA 1.2 combobox: input `role="combobox"`, `aria-expanded`, `aria-controls`, `aria-autocomplete="list"`, `aria-activedescendant`; list `role="listbox"`, options `role="option"` + `aria-selected`.

## Do and don't

- ✅ Match on name, code and area: "STB", "Batangas"
- ❌ Use for fewer than ~8 options

## What you provide

`options` ({value,label,meta,keywords}), `value`/`onChange`, `label`, `placeholder`, `emptyText`, `renderOption`.

## Code

```jsx
// window.Pidols (namespace) — React 18; load tokens.css + components/bundle.css
const P = window.Pidols;
<P.Combobox label="Branch" options={branches.map(b => ({ value: b.id, label: b.name, meta: b.id, keywords: b.area }))} />
```

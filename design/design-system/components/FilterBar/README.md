# FilterBar

One row above the data: search, dimension chips, date range, clear-all and the result count.

## Anatomy

1. Search field
2. Filter chips: "Region: South Luzon" (active chips `brand-soft`)
3. Date range
4. "Clear n filters"
5. Result count (live region)
6. Optional actions (Export)

## States

| State | Treatment |
| --- | --- |
| hover | Chip `surface-sunken`. |
| focus | 2px `focus-ring` outline with a 2px gap (`focus-ring-offset`); never removed. |
| active | Active chips `brand-soft` + `brand` border. |
| disabled | n/a |
| loading | Result count shows "Updating…". |
| error | n/a |
| read-only | n/a |
| skeleton | n/a |
| offline | Filters apply to cached data; count says "(cached)". |

## Keyboard and screen readers

- **Keyboard:** Chips are popover buttons; checkboxes inside.
- **ARIA:** `role="search"`; result count is `aria-live="polite"`.

## Do and don't

- ✅ Put filters in the URL so views can be shared and saved
- ❌ Second filter rows or filter sidebars on the same page

## What you provide

`search`/`onSearch`, `children` (FilterChip, DateRangePicker), `activeCount`, `onClear`, `resultLabel`, `actions`. `FilterChip`: `label`, `options` ({value,label,count}), `value`, `onChange`, `single`.

## Code

```jsx
// window.Pidols (namespace) — React 18; load tokens.css + components/bundle.css
const P = window.Pidols;
<P.FilterBar search={q} onSearch={setQ} activeCount={n} onClear={clear} resultLabel="6 of 22 branches">
  <P.FilterChip label="Region" options={regions} value={reg} onChange={setReg} />
</P.FilterBar>
```

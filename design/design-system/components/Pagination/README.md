# Pagination

Pages through server-paged lists.

**Use it for:** Transactions, audit logs, invoices.  
**Not for:** Tables where all rows are loaded (use virtualisation in `DataTable`).

## Anatomy

1. Range text "76–100 of 1,284 transactions"
2. Prev / pages / next
3. Rows-per-page select

## States

| State | Treatment |
| --- | --- |
| hover | `state-hover`. |
| focus | 2px `focus-ring` outline with a 2px gap (`focus-ring-offset`); never removed. |
| active | Current page `brand-soft`. |
| disabled | Prev/next at the ends. |
| loading | Keep the pager, skeleton the rows. |
| error | n/a |
| read-only | n/a |
| skeleton | n/a |
| offline | Only cached pages; others disabled with reason. |

## Keyboard and screen readers

- **ARIA:** `<nav aria-label="Pagination">`, `aria-current="page"`, page buttons labelled "Page 4".

## Do and don't

- ✅ Keep page size per user
- ❌ Hide the total

## What you provide

`page`, `pageCount`, `total`, `pageSize`, `onPageChange`, `onPageSizeChange`, `itemLabel`.

## Code

```jsx
// window.Pidols (namespace) — React 18; load tokens.css + components/bundle.css
const P = window.Pidols;
<P.Pagination page={4} pageCount={52} total={1284} pageSize={25} onPageChange={setPage} onPageSizeChange={setSize} />
```

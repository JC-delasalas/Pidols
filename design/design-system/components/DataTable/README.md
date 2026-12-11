# DataTable

The workhorse grid: sort, pin and resize columns, select with bulk actions, inline edit, saved views, export, totals and virtualisation.

## Anatomy

1. Toolbar: saved views menu, custom tools, Columns popover, Export menu
2. Bulk bar replaces the toolbar while rows are selected (count + actions + Clear)
3. Sticky header (`table-header-bg`) with sort buttons, pin icon and resize handles
4. Pinned left columns with an edge shadow
5. Rows (`row-h-*` by density), tabular numbers right-aligned
6. Editable cells: dotted underline + pencil on hover
7. Sticky totals footer
8. Virtualisation note (rows in DOM)

## Variants

| Variant | Use |
| --- | --- |
| `selectable` | Checkbox column with select-all / indeterminate. |
| `read-only` | `selectable={false}`, no editable columns. |
| `plain` | Compact embedded tables (chart table views). |

## Sizes

| Size | Use |
| --- | --- |
| `compact` | 32px rows: HQ analysis. |
| `comfortable` | 44px: default. |
| `touch` | 56px: tablet. |

## States

| State | Treatment |
| --- | --- |
| hover | Row overlay `table-row-hover`. |
| focus | Cell buttons and header buttons show the ring; the scroll region itself is focusable for keyboard scrolling. |
| active | Selected rows `table-row-selected` + `aria-selected`. |
| disabled | Locked bulk actions show a lock and tooltip. |
| loading | Six skeleton rows; header and toolbar stay; `aria-busy`. |
| error | Row-level: `danger-bg` row (sync conflict). Table-level: `EmptyState kind=error` in the body. |
| read-only | Non-editable columns render plain text. |
| skeleton | As loading. |
| offline | Edits queue; pending rows get a `warning-solid` left marker; conflicts turn the row `danger-bg` with a Review action. |

## Keyboard and screen readers

- **Keyboard:** Tab through header sort buttons, resize handles (← → resize by 16px), row checkboxes and editable cells. Enter or F2 edits a cell, Enter saves, Esc cancels. Space toggles a checkbox.
- **ARIA:** Native `<table>` with `<caption>`, `scope=col`, `aria-sort` on sortable headers, `aria-rowcount`/`aria-rowindex` when virtualised, `aria-selected` on selected rows. Bulk bar is a labelled region and announces the count.

## Do and don't

- ✅ Right-align numbers; tabular figures; units in the header ("Net sales ₱")
- ✅ Pin the identifying column
- ✅ Totals in the footer, not a fake last row
- ❌ More than ~10 visible columns by default (use the Columns popover)
- ❌ Colour a whole row to mean status (use a `StatusPill` cell)

## What you provide

`rows`, `columns` ({key, header, type: text|number|money|pct|qty|status|date, width, pin, sortable, editable, render, sortValue}), `getRowId`, `selected`/`onSelectedChange`, `sort`/`onSortChange`, `bulkActions` ({label, icon, onClick, allowed, reason, tone}), `views`/`activeView`/`onViewChange`, `onExport(format)`, `onEdit(id, key, value)`, `totals`, `loading`, `height`, `virtualize` (auto above 200 rows), `density`, `rowActions`, `emptyState`.

## Code

```jsx
// window.Pidols (namespace) — React 18; load tokens.css + components/bundle.css
const P = window.Pidols;
<P.DataTable caption="Branch performance" rows={rows} columns={[
  { key: 'name', header: 'Branch', pin: 'left', sortable: true },
  { key: 'status', header: 'Status', type: 'status' },
  { key: 'sales', header: 'Net sales', type: 'money', sortable: true },
  { key: 'target', header: 'Dec target', type: 'money', editable: true },
]} bulkActions={[{ label: 'Schedule QA audit', onClick: ids => … }]} views={views} onExport={fmt => …} onEdit={(id, key, v) => …} totals={{ sales: total }} />
```

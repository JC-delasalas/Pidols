# CommandPalette

⌘K / Ctrl+K: jump to any branch, record or action from anywhere; role-aware.

## Anatomy

1. Search input (56px)
2. Grouped results: Branches, Records, Actions
3. Item: icon, label, hint, shortcut, lock if not allowed
4. Footer with key hints

## States

| State | Treatment |
| --- | --- |
| hover | Active item `brand-soft`. |
| focus | Input keeps focus; active item via `aria-activedescendant`. |
| active | n/a |
| disabled | n/a |
| loading | "Searching…" row for remote results. |
| error | "Search is unavailable. Recent items still work." |
| read-only | n/a |
| skeleton | n/a |
| offline | Searches cached branches and recent records only; says so. |

## Keyboard and screen readers

- **Keyboard:** ⌘K / Ctrl+K opens, ↑/↓ move, Enter opens, Esc closes.
- **ARIA:** Dialog containing a combobox + listbox (`role=option`, `aria-selected`).

## Do and don't

- ✅ Show actions the role cannot take as locked, with a reason
- ❌ Use it as the only route to a feature

## What you provide

`open`, `onClose`, `groups` ([{label, items:[{id,label,icon,hint,shortcut,disabled,reason}]}]), `onSelect`.

## Code

```jsx
// window.Pidols (namespace) — React 18; load tokens.css + components/bundle.css
const P = window.Pidols;
<P.CommandPalette open={open} onClose={close} groups={groups} onSelect={go} />
```

# Menu

A list of actions opened from a button; used for overflow and row actions.

**Use it for:** 3–8 related actions on one object (PO, branch, batch).  
**Not for:** Choosing a value (use `Select`/`Combobox`), navigation trees.

## Anatomy

1. Trigger (any `Button`/`IconButton`)
2. Menu panel (`surface-raised`, `shadow-2`, `radius-lg`)
3. Items: icon + label + optional hint
4. Separators
5. Locked items show a lock with the reason

## States

| State | Treatment |
| --- | --- |
| hover | `state-hover` fill and a 2px `focus-ring` inset bar. |
| focus | Same as hover (roving focus). |
| active | Item fires and the menu closes. |
| disabled | `ink-disabled`, lock icon carries the reason. |
| loading | Not used; open instantly. |
| error | n/a |
| read-only | Omit write actions. |
| skeleton | n/a |
| offline | Server-only actions (Approve) disabled with "Needs connection". |

## Keyboard and screen readers

- **Keyboard:** ↓ or Enter/Space on the trigger opens and focuses the first item. ↑/↓ move, Home/End jump, Enter selects, Esc or Tab closes and returns focus to the trigger.
- **ARIA:** Trigger: `aria-haspopup="menu"`, `aria-expanded`, `aria-controls`. Panel `role="menu"`, items `role="menuitem"`, separators `role="separator"`.

## Do and don't

- ✅ Put destructive items last, after a separator, in `danger-fg`
- ❌ Nest menus
- ❌ Hide the only way to do a task inside a menu

## What you provide

`trigger` element, `items` ({label, icon, hint, onSelect, disabled, reason, tone} | {separator}), `label`, `align`.

## Code

```jsx
// window.Pidols (namespace) — React 18; load tokens.css + components/bundle.css
const P = window.Pidols;
<P.Menu label="Actions for PO-2026-00412" trigger={<P.IconButton icon="ellipsis" label="Actions" />}
  items={[{ label: 'Duplicate', icon: 'copy' }, { separator: true }, { label: 'Cancel PO', icon: 'circle-x', tone: 'danger' }]} />
```

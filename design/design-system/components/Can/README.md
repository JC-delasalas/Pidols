# Can

Permission-aware wrapper: shows an action, disables it with the reason, or hides it, based on the viewer's role.

**Use it for:** Every action whose availability depends on role or scope (approve, suspend, edit price, view royalties).  

## Anatomy

1. The wrapped action
2. Lock icon replaces its icon when not allowed
3. Tooltip with the reason and who can do it

## Variants

| Variant | Use |
| --- | --- |
| `disable` | Default. The user can see the action exists and learns who to ask. |
| `hide` | For actions entirely outside a role (a cashier never sees price editing). |
| `read-only` | Fields render with `readOnly` and the lock affordance (see `TextField`). |

## States

| State | Treatment |
| --- | --- |
| hover | Tooltip opens with the reason. |
| focus | Stays focusable (`aria-disabled`, not `disabled`) so keyboard users get the reason. |
| active | Click is swallowed. |
| disabled | This is the disabled state: lock icon + muted label. |
| loading | While the role is resolving, render a `Skeleton`, never a flash of the enabled action. |
| error | If permission can't be resolved, fail closed (disabled with "Couldn't check your access"). |
| read-only | See variant. |
| skeleton | As loading. |
| offline | Use the last cached permission set; server-checked actions show "Needs connection". |

## Keyboard and screen readers

- **Keyboard:** Locked actions stay in the Tab order.
- **ARIA:** `aria-disabled="true"` plus a tooltip referenced by `aria-describedby`.

## Do and don't

- ✅ Name the role and a person: "Royalty waivers need a Franchise Manager."
- ❌ Rely on the client alone: the API enforces the same rule
- ❌ Disable with no reason

## What you provide

`allowed` (boolean from your permission service), `reason`, optional `request`, `mode`.

## Code

```jsx
// window.Pidols (namespace) — React 18; load tokens.css + components/bundle.css
const P = window.Pidols;
<P.Can allowed={user.can("royalty.waive")} reason="Royalty waivers need a Franchise Manager." request="Request approval from Jun Villanueva">
  <P.Button>Approve royalty waiver</P.Button>
</P.Can>
```

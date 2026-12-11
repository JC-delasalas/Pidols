# ScopeSwitcher

Sets the data scope: HQ › Region › Area › Franchisee › Branch. Levels above a user's role are locked.

## Anatomy

1. One segment per level: level name (overline) + value + chevrons
2. Separator chevrons
3. Dashed "+ Next level" to drill down
4. Lock on levels outside the role

## States

| State | Treatment |
| --- | --- |
| hover | `state-hover` + border. |
| focus | 2px `focus-ring` outline with a 2px gap (`focus-ring-offset`); never removed. |
| active | Current (deepest) segment raised on `surface`. |
| disabled | Locked segments are static text with a lock. |
| loading | Segment shows a spinner while counts load. |
| error | n/a |
| read-only | n/a |
| skeleton | n/a |
| offline | Uses the cached hierarchy. |

## Keyboard and screen readers

- **Keyboard:** Each segment is a menu button (see `Menu`).
- **ARIA:** `<nav aria-label="Data scope">` with an ordered list; each button names level and value.

## Do and don't

- ✅ Persist the scope per user and show it on every page title and export
- ❌ Let the scope silently reset when navigating

## What you provide

`path` ([{level,id,label}]), `options` keyed by level, `onChange(index, option)`, `lockedUntil` (from the user's role).

## Code

```jsx
// window.Pidols (namespace) — React 18; load tokens.css + components/bundle.css
const P = window.Pidols;
<P.ScopeSwitcher path={[{ level: 'HQ', label: "Pidol's HQ" }, { level: 'Region', label: 'South Luzon' }]} options={{ Region: regions, Area: areas }} onChange={(i, o) => …} lockedUntil={0} />
```

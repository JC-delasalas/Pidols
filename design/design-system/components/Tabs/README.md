# Tabs

Switches between sections of one page or views inside a card.

## Variants

| Variant | Use |
| --- | --- |
| `line` | Page sections; `brand` underline on the selected tab. |
| `pill` | In-card views on a sunken track. |

## States

| State | Treatment |
| --- | --- |
| hover | `state-hover`. |
| focus | 2px `focus-ring` outline with a 2px gap (`focus-ring-offset`); never removed. |
| active | Selected: `ink`, underline. |
| disabled | `ink-disabled`. |
| loading | Panel skeleton; tabs stay. |
| error | n/a |
| read-only | n/a |
| skeleton | n/a |
| offline | Tabs whose data isn't cached show a `cloud-off` icon. |

## Keyboard and screen readers

- **Keyboard:** Arrows move and select (automatic activation), Home/End jump; Tab moves into the panel.
- **ARIA:** `role=tablist/tab/tabpanel`, `aria-selected`, `aria-controls`, `aria-labelledby`.

## Do and don't

- ✅ Counts in a `Badge`
- ❌ Use tabs for steps (use a wizard)

## What you provide

`tabs` ({id,label,icon,count,disabled,content}), `value`/`onChange`, `variant`, `label`.

## Code

```jsx
// window.Pidols (namespace) — React 18; load tokens.css + components/bundle.css
const P = window.Pidols;
<P.Tabs label="Branch sections" tabs={[{ id: 'overview', label: 'Overview', content: … }, { id: 'production', label: 'Production', count: 12 }]} />
```

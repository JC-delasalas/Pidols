# StatusPill

Shows a record's lifecycle or freshness state: one tone, one icon and one word for every state in Pidol's HQ.

## Anatomy

1. Pill (`radius-pill`), tone fill and border
2. Icon (14px)
3. Word

## Variants

| Variant | Use |
| --- | --- |
| `Branch` | Prospect → Signed → Pre-opening → Open → Suspended → Closed |
| `Purchase order` | Draft → Submitted → Approved / Rejected → Delivered → Reconciled |
| `Bake batch` | Planned → Proofing → Baking → Ready → Sold out / Day-old |
| `Freshness` | Fresh → Aging → Day-old; Wastage, Bad order |
| `Finance / QA` | Due, Paid, Partially paid, Overdue; Passed, Needs action, Failed |
| `Sync` | Synced, Pending sync, Conflict |

## Sizes

| Size | Use |
| --- | --- |
| `sm` | 20px: tables. |
| `md` | 24px: default. |
| `lg` | 32px: tablet cards. |

## States

| State | Treatment |
| --- | --- |
| hover | n/a |
| focus | n/a |
| active | n/a |
| disabled | n/a |
| loading | n/a |
| error | n/a |
| read-only | n/a |
| skeleton | Pill block. |
| offline | A `pending` pill can sit next to the record's own status. |

## Keyboard and screen readers

- **ARIA:** Text is the label; the icon is decorative. Never rely on the tone: the word is always there. In the bright theme pills get a solid outline.

## Do and don't

- ✅ Use the shared `STATUS` map so every screen says the same word
- ❌ Invent per-screen colours or synonyms ("Live" vs "Open")

## What you provide

`status` (a key of `Pidols.STATUS`) or custom `tone` + `icon` + `children`; `size`.

## Code

```jsx
// window.Pidols (namespace) — React 18; load tokens.css + components/bundle.css
const P = window.Pidols;
<P.StatusPill status="proofing" />
<P.StatusPill status="overdue" size="sm" />
```

# Modal

A focus-trapped dialog for confirmations and short, blocking forms.

**Use it for:** Destructive confirmations, submit-for-approval, short forms that must finish before continuing.  
**Not for:** Long forms (use a page or `Drawer`).

## Anatomy

1. Scrim (`scrim`)
2. Panel: `surface-raised`, `radius-xl`, `shadow-3`
3. Danger glyph (destructive only)
4. Title (Fraunces 22) + description
5. Body
6. Footer on `surface-sunken`: secondary left, primary right

## Variants

| Variant | Use |
| --- | --- |
| `default` |  |
| `danger` | `role=alertdialog`, danger glyph, `danger` primary button. |

## Sizes

| Size | Use |
| --- | --- |
| `sm` | 400px |
| `md` | 520px |
| `lg` | 720px |

## States

| State | Treatment |
| --- | --- |
| hover | n/a |
| focus | Focus moves into the dialog and is trapped; returns to the trigger on close. |
| active | n/a |
| disabled | n/a |
| loading | Primary button loading; dialog stays open. |
| error | Banner inside the body; keep the user's input. |
| read-only | n/a |
| skeleton | n/a |
| offline | Primary may say "Save offline"; server-only actions disabled with reason. |

## Keyboard and screen readers

- **Keyboard:** Tab cycles inside; Esc closes (unless `dismissible={false}`).
- **ARIA:** `role="dialog"` / `alertdialog`, `aria-modal`, `aria-labelledby`, `aria-describedby`.

## Do and don't

- ✅ Name the object and the consequence: "Suspend Laoag – Rizal St?"
- ✅ Type-to-confirm for irreversible actions
- ❌ "Are you sure?"
- ❌ Two primary buttons

## What you provide

`open`, `onClose`, `title`, `description`, `children`, `footer`, `tone`, `size`, `dismissible`. `inline` renders without the overlay for docs.

## Code

```jsx
// window.Pidols (namespace) — React 18; load tokens.css + components/bundle.css
const P = window.Pidols;
<P.Modal open={open} onClose={close} tone="danger" title="Suspend Laoag – Rizal St?" description="Orders and POS sync stop at the end of today's shift."
  footer={<><P.Button variant="ghost" onClick={close}>Keep open</P.Button><P.Button variant="danger">Suspend branch</P.Button></>} />
```

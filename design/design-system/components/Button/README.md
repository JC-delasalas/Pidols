# Button

Triggers an action; the primary variant marks the one thing a view is for.

**Use it for:** Submitting, saving, starting a batch, paying. Use `link` for navigation that reads as text.  
**Not for:** Navigation between pages (use a link), toggles (use `Switch` or `SegmentedControl`).

## Anatomy

1. Container (`button-*-bg`, `radius-md`)
2. Optional leading icon (Lucide, 18px)
3. Label: verb first, sentence case
4. Optional trailing icon (chevron for menus)
5. Spinner replaces the leading icon while loading

## Variants

| Variant | Use |
| --- | --- |
| `primary` | `button-primary-bg` / `button-primary-fg`. At most one per view. |
| `secondary` | `button-secondary-bg` with a `button-secondary-border` outline. |
| `ghost` | No fill; `button-ghost-bg-hover` on hover. Toolbars, cancel. |
| `danger` | `button-danger-bg`. Only inside a confirmation, never as the first step. |
| `link` | `ink-link`, underlined. Inline actions in text. |
| `brand` | `action-primary` with a soft red glow. The one call to action on a photo or brand ground (website, apps). |
| `butter` | `surface-butter` / `on-surface-butter`. Primary action on `surface-oven` and `surface-ube`. |
| `ink` | `surface-oven` / `on-surface-oven`. Primary action on `surface-butter` and on red. |
| `inverse` | Transparent with a 1.5px `on-surface-oven` outline. Secondary action on dark grounds and photos. |

## Sizes

| Size | Use |
| --- | --- |
| `sm` | 28px (`control-h-compact`): dense tables, filter bars. |
| `md` | 36px (`control-h-comfortable`): default. |
| `lg` | 48px (`control-h-touch`): tablet and mobile; hit area never under `touch-target-min`. |
| `shape="pill"` | Fully rounded (`radius-pill`), lifts 2px on hover. Website and app actions; `lg` pill is 56px. |

## States

| State | Treatment |
| --- | --- |
| hover | Fill steps to `button-primary-bg-hover` (primary) or `surface-sunken` (secondary). |
| focus | 2px `focus-ring` outline with a 2px gap (`focus-ring-offset`); never removed. |
| active | `action-primary-pressed` and a 1px press-down. |
| disabled | `surface-sunken` fill, `ink-disabled` label, `cursor: not-allowed`. Prefer `Can` with a reason over a silent disable. |
| loading | Spinner replaces the icon, label stays, `aria-busy`, width does not jump. |
| error | Buttons don't show errors; the form or a toast does. |
| read-only | Not rendered. Remove actions the user cannot take. |
| skeleton | `Skeleton` 36px × label width. |
| offline | Writes still work and queue; label may change to "Save offline" with the `cloud-off` icon. |

## Keyboard and screen readers

- **Keyboard:** Enter and Space activate. Tab order follows reading order.
- **ARIA:** Native `<button>`. Icon-only buttons need `label` (see `IconButton`). Loading sets `aria-busy`; locked sets `aria-disabled` so it stays focusable and the tooltip explains why.

## Do and don't

- ✅ "Approve batch", "Pay ₱210,620.48": verb + object
- ✅ One primary per view; the rest secondary or ghost
- ✅ Put the primary action last in a button row (right)
- ✅ On brand grounds pick the variant by ground: brand or butter on oven, ink on butter, butter on ube
- ❌ "OK", "Submit", "Click here"
- ❌ Two red buttons side by side
- ❌ Disable without saying why

## What you provide

`children` (label), optional `icon`, `iconRight`, `variant`, `size`, `shape` (`pill`), `href` (renders an `<a>` that looks like a button), `loading`, `disabled`, `fullWidth`, and any `<button>` attribute.

## Code

```jsx
// window.Pidols (namespace) — React 18; load tokens.css + components/bundle.css
const P = window.Pidols;
<P.Button icon="plus">New bake plan</P.Button>
<P.Button variant="secondary" icon="download">Export</P.Button>
<P.Button loading>Submitting…</P.Button>
<P.Button variant="butter" shape="pill" size="lg" href="#breads">See today's breads</P.Button>
```

With shadcn/ui + the Pidol's Tailwind preset: shadcn `<Button>` with `className="h-control rounded bg-button-primary-bg text-button-primary-fg hover:bg-button-primary-bg-hover"`.

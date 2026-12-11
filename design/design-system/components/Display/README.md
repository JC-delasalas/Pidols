# Display

The brand headline: Fraunces Black with the soft axis, set big and tight so one line carries the section.

**Use it for:** One headline per section on the website and one title per app screen.  
**Not for:** Body copy, labels, buttons, anything under 28px (use the Interface styles).

## Anatomy

1. Element you choose with `as` (h1–h3 or p)
2. Optional `lines`: each becomes its own block so it can rise in

## Variants

| Variant | Use |
| --- | --- |
| `level=xl` | `hero-xl` 172px (96px on phones). The page's one hero line. |
| `level=l` | `hero-l` 112px. Website section headings. |
| `level=m` | `hero-m` 72px. Sign-in, sub-pages, console greetings. |
| `level=s` | `hero-s` 40px. App screen titles, numbers on brand cards. |
| `level=title` | `title-serif` 28px. Product, plan and card titles. |
| `tone` | `ink` (default), `flour` on dark grounds, `white` on ube and red. |

## States

| State | Treatment |
| --- | --- |
| hover | n/a |
| focus | n/a |
| active | With `animate`, lines rise in once, 110ms apart (`duration-reveal`, `ease-rise`). Under `prefers-reduced-motion: reduce` it shows its end state at once. |
| disabled | n/a |
| loading | n/a |
| error | n/a |
| read-only | n/a |
| skeleton | One `Skeleton` bar per line at the line height. |
| offline | n/a |

## Keyboard and screen readers

- **ARIA:** Use a real heading level for headings (`as="h2"`); `lines` stay one heading to screen readers.

## Do and don't

- ✅ Write it short: 2–6 words
- ✅ Keep one Display per section so the hierarchy reads at a glance
- ✅ Pair it with one plain-language lede
- ❌ Highlight one word in another colour or italic
- ❌ Stack two Displays without content between them

## What you provide

`as`, `level`, `tone`, `lines` or `children`, `animate`.

## Code

```jsx
// window.Pidols (namespace) — React 18; load tokens.css + components/bundle.css
const P = window.Pidols;
<P.Display as="h1" level="xl" tone="flour" lines={['Mainit', 'pa.']} animate />
<P.Display level="l">At the counter today</P.Display>
```

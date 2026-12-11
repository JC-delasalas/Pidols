# Reveal

Brings content in as it scrolls into view: rise, scale, clip, or one child after another.

**Use it for:** Section headings, the first row of a grid, step lists on the website.  
**Not for:** App screens the user returns to often, forms, anything above the fold that must show at once.

## Anatomy

1. Wrapper element (`as`)
2. Children, revealed together or with `stagger`

## Variants

| Variant | Use |
| --- | --- |
| `effect=rise` | 40px up and fade in. Default. |
| `effect=scale` | From 94% and fade. |
| `effect=clip` | Wipes up from the bottom: good for big headlines. |
| `stagger` | Milliseconds between direct children (90ms for lists). |

## States

| State | Treatment |
| --- | --- |
| hover | n/a |
| focus | n/a |
| active | Plays once per element (`duration-reveal`, `ease-rise`). Under `prefers-reduced-motion: reduce` it shows its end state at once. |
| disabled | n/a |
| loading | n/a |
| error | n/a |
| read-only | n/a |
| skeleton | n/a |
| offline | n/a |

## Keyboard and screen readers

- **ARIA:** Content is in the DOM from the start; only its appearance animates, so screen readers and find-in-page are unaffected.

## Do and don't

- ✅ Reveal a section's heading or first row, not every element
- ✅ No-script pages can use the CSS utility class `ph-in-view` (scroll-driven) instead
- ❌ Reveal body text line by line
- ❌ Delay anything more than 600ms

## What you provide

`as`, `effect`, `delay`, `stagger`, `children`.

## Code

```jsx
// window.Pidols (namespace) — React 18; load tokens.css + components/bundle.css
const P = window.Pidols;
<P.Reveal effect="clip"><P.Display level="l">At the counter today</P.Display></P.Reveal>
<P.Reveal stagger={90}>{steps.map((s) => <Step {...s} />)}</P.Reveal>
```

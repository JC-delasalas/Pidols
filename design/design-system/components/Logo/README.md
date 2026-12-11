# Logo

Pidol, the brand mascot, as one atom. It is the only way the logo is placed: SiteHeader, SiteFooter, Hero and AppShell all compose it.

**Use it for:** The brand mark on every website page and app screen, and the full mascot in the home page hero.  
**Not for:** Decoration inside content, or a cropped face. Never crop it to a head shot.

## Anatomy

1. One `img` of a mascot file you pass as `src`
2. Optional link wrapper when you pass `href` (the link gets the accessible name; the image goes silent)

## Variants

| Variant | File | Use |
| --- | --- | --- |
| `badge` | `pidols-mascot-badge.png`: half-body figure on transparency | Website headers (`header` 132px, `84` on solid headers, 96px on phones) and footers (`footer` 160px). |
| `icon` | `pidols-mascot-icon.png`: half-body figure on a butter square | App bars (`appbar` 52px), tablet bars (58px), menus and favicons (`sm` 36, `xs` 28). Reads down to 28px. |
| `mascot` | `pidols-mascot-logo.png`: the full figure | The home page hero (`hero` 720px, stands on the bottom edge) and big promos. |
| `size` | a name (`xs` 28, `sm` 36, `md` 48, `appbar` 52, `lg` 64, `header` 132, `footer` 160, `hero` 720) or a pixel height. Width follows the file. |

## States

| State | Treatment |
| --- | --- |
| hover | In SiteHeader the badge tips 3° and grows 3% (`duration-base`). |
| focus | With `href`, a 3px butter ring 4px out. |
| active | n/a |
| disabled | n/a |
| loading | n/a |
| error | If the file fails, the `alt` text shows: keep it "Pidol's Bakeshop". |
| read-only | n/a |
| skeleton | Not needed: the logo is always the first thing to load. |
| offline | n/a |

## Keyboard and screen readers

- **ARIA:** Pass `href` for a home link: the link is named by `alt`, the image is `alt=""`. In app bars next to the app's name, pass `alt=""`.

## Do and don't

- ✅ Show the half-body figure or the full figure, never less
- ✅ Use `icon` at 64px and below, `badge` above it
- ✅ Give the mascot room: nothing overlaps its face or hands
- ❌ Crop to a head shot, recolour it, or put it in a circle
- ❌ Bring back the illustrated lockup: it is retired

## What you provide

`variant`, `src`, `size`, `alt`, `href`.

## Code

```jsx
// window.Pidols (namespace) — React 18; load tokens.css + components/bundle.css
const P = window.Pidols;
<P.Logo variant="badge" size="header" src="/_blob/…badge" href="/" />
<P.Logo variant="icon" size="appbar" src="/_blob/…icon" alt="" />
<P.Hero image={hero} mascot={{ src: '/_blob/…mascot' }} lines={['Mainit', 'pa.']} />
```

In a Design canvas: `<x-import component-from-global-scope="Pidols.Logo" variant="badge" size="header" src="/_blob/…" href="Main.dc.html"></x-import>`.

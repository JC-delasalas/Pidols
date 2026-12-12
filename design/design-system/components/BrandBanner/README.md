# BrandBanner

The brand cover: one bakery scene, art-directed for every screen, with the full mascot logo and the headline in live text.

**Use it for:** The top of the website home page, the Bread Club and franchise landing pages, campaign pages.  
**Not for:** Alerts or messages (that is `Banner`), or a second cover on the same page.

## Anatomy

1. Scene photo: a different crop for each screen (`images.desktop`, `images.tablet`, `images.mobile`), loaded with `<picture>` so a phone only downloads its own
2. The `Logo` atom, `mascot` variant: the full main logo, never cropped to a head shot
3. Front layer (`images.mobileFront`, phone only): the bread cut out of the phone photo and laid over the mascot, so he stands behind the counter and the hard bottom edge of the logo disappears
4. Copy: the `Display` atom (headline) and an optional `sub` line

## Layouts

| Screen | Frame | Mascot | Words |
| --- | --- | --- | --- |
| Desktop, 1024px and up | 3:1 | 97% tall, in front of the counter on the left | Headline on the wall, top right. `sub` is read by screen readers only: there is no room on the wall. |
| Tablet, 600 to 1023px | 2:1 | 90% tall, in front on the left | Headline and `sub`, top right |
| Phone, under 600px | 4:5 | 46% tall, behind the bread, apron wordmark fully visible | Headline to the right of his hat. `sub` for screen readers only. |

Headlines over 12 characters ("Fresh from the oven") step down to 62% and wrap to two lines, so they still end above the food on every screen. Keep it short: "Mainit pa." fills the wall best.

`layout="auto"` (default) picks by screen width. `layout="desktop" | "tablet" | "mobile"` fixes one, for previews and fixed-size placements. Type scales with the banner's own width (container units), so it holds at 360px and at 2560px.

## States

| State | Treatment |
| --- | --- |
| loading | The frame keeps its aspect ratio and shows butter (`surface-butter`) until the photo arrives: no layout shift. |
| motion | Once, on load: the photo settles from 104% to 100% (1.6s) and the mascot rises 18% into place (1.1s, after 150ms). On a phone he rises from behind the bread. |
| reduced motion | Both are off; everything is in place at once. |
| hover, focus, active, disabled, error, read-only, skeleton, offline | n/a: the banner is not interactive. |

## Keyboard and screen readers

- **ARIA:** It is a `section`; give it `aria-label` when the page has several. The mascot has descriptive `alt`; the photos are decorative (`alt=""`). The headline is an `h2`, so pass a page `h1` elsewhere or set it in your page structure.

## Do and don't

- ✅ Keep the words on the bare wall: the layouts above are measured so they never sit on food or on Pidol
- ✅ Use the layers from Assets › Banners together: each crop matches its mascot position
- ✅ If the banner tool moves the mascot or words for a website size, change the same percentages in the `ph-cover` CSS and rebuild
- ❌ Swap in a different photo without re-cutting the phone front layer
- ❌ Put buttons inside it: the call to action goes under it or in the header
- ❌ Crop, recolour or shrink the mascot below the phone layout's 46%

## What you provide

`images` (`desktop`, `tablet`, `mobile`, `mobileFront`), `mascotSrc`, `mascotAlt`, `headline`, `sub`, `layout`, `motion`, `as`.

## Code

```jsx
const P = window.Pidols; const S = P.sample;
<P.BrandBanner images={S.banner} mascotSrc={S.mascot} sub="Pandesal and Filipino breads, baked in small batches through the day." />
```

In a Design canvas: `<x-import component-from-global-scope="Pidols.BrandBanner" images="{{banner}}" mascot-src="/_blob/…" headline="Mainit pa."></x-import>`.

For a fixed image (social posts, link previews, print), use the ready-made covers in the *Banner exports* card instead.

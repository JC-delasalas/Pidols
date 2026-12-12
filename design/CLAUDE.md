# CLAUDE.md: Pidol's Bakeshop

This repo holds the approved designs for Pidol's Bakeshop: the **Pidol's HQ** design system, the public website, the **Premium Bread Club** customer app and the **franchise app**. When you build or change anything for Pidol's, follow these files. Don't invent new styles.

## Sources of truth, in order

1. `design-system/`: tokens, rules and components. If a screen and the design system disagree, the design system wins.
2. `canvas/*.dc.html`: the approved screens. Read them for layout, copy, content and motion.
3. `assets/`: the logos and photos. Use these files; don't generate or download replacements.

## Where things are

| Need | Look in |
|---|---|
| Design principles (hierarchy, contrast, grid, spacing, accessibility) | `design-system/00-principles.md` |
| Tokens: colour, type, spacing, radius, motion | `design-system/02-tokens.md`, `design-system/tokens.json` |
| Tokens ready to use | `design-system/assets/Developer/`: `pidols-hq.tokens.css` (CSS variables), `tailwind-preset.js`, `pidols-hq.tokens.dtcg.json` |
| Atomic structure: Foundations → Atoms → Molecules → Organisms → Templates → Pages | `design-system/03-components.md` |
| One component's rules (anatomy, variants, the nine states, keyboard, ARIA, do and don't, code) | `design-system/components/<Name>/README.md` |
| Component props | `design-system/components/index.d.ts` |
| Ready-made React components (React 18, loaded as `window.Pidols`) | `design-system/components/bundle.js` and `bundle.css` |
| Component source | `design-system/source/components-src/` (`core.jsx`, `bakery.jsx`, `brand.jsx`, ...) |
| Brand grounds, photography and motion system | `design-system/09-brand-and-motion.md` |
| Patterns, data visualisation, content style, accessibility and i18n, governance | `design-system/04-` to `08-*.md` |
| Fonts (Fraunces, Plus Jakarta Sans, JetBrains Mono) | `design-system/fonts/` |
| Menu items and prices | `canvas/Menu.dc.html`: the data is in `renderVals()` at the bottom of the file |
| Which `/_blob/<id>` in a screen is which file | `canvas/ASSETS.md` |
| Logos and how to use them | `assets/logo/`, `design-system/assets/Logos/README.md` |
| Brand banner / cover photo, every size | `assets/banners/`, `design-system/components/BrandBanner/README.md`, `design-system/components/BannerExports/README.md`; rebuild with `tools/banners/` |
| Photos and how to use them | `assets/photos/`, `design-system/assets/Photography/README.md`, `design-system/components/ProductLibrary/README.md` (all 35 with their Manila Depot prices; in code `sample.photos.<camelCaseName>`) |

## Screens

- **Website (1440 wide, responsive down to 390):** `Main` (Home), `Menu` (full menu), `Franchise`, `SignIn`.
- **Bread Club app (390 × 844):** `ClubHome`, `ClubShop`, `ClubCheckout`, `ClubTrack`, `ClubPlans`, `ClubAccount`.
- **Franchise app:** `PartnerToday` and `PartnerOrders` (phone), `PartnerProduction` (tablet, 1194 × 834), `PartnerPortal` (desktop HQ console).

### Reading a `.dc.html` file

Each file is one screen from the Claude design canvas.

- `<helmet><style>` holds the screen's CSS.
- `{{name}}` reads a value that `renderVals()` returns.
- `<sc-if>` and `<sc-for>` are conditionals and loops.
- `<x-import component-from-global-scope="Pidols.X" ...>` renders design-system component `X`, with attributes as props (`on-change` → `onChange`).
- `<a href="Other.dc.html">` is a prototype link to another screen.
- `/_blob/<id>` is an uploaded picture: map it with `canvas/ASSETS.md`.

When you turn a screen into production code, rebuild it with real components and routes. Don't ship `.dc.html` files.

## Brand rules you must keep

- **Colours:** oven `#24120C`, butter `#F0B04F`, ube `#5E33A2`, flour `#FBF5EE`, red `#CD080D`. Use the tokens, never raw hex values in new code.
- **Red** is only for the one primary action, the franchise band and a chosen package. Never use it as a reading ground.
- **Grounds:** one ground per section, and a new idea starts on a new ground.
  - Small text on ube uses `ube-accent` `#F7C873`, not butter (butter on ube is only 4.46:1).
- **Type:**
  - Fraunces Black is for headlines only (`Display`): one per section, short (2–6 words), sentence case, with no single word picked out in another colour.
  - Plus Jakarta Sans is for everything else.
- **Photos:**
  - Food is shot on the colour it sits on. On butter, feather the photo into the ground. On any other ground, show it as a rounded card.
  - Crop 4:3 cards at about 62% horizontal, because the food sits right of centre.
- **Motion:**
  - One hero moment per page.
  - Reveals as content scrolls in, indicators that slide to a choice, numbers that count up, charts that draw in.
  - Always honour `prefers-reduced-motion`.
- **Accessibility:**
  - Text contrast 4.5:1 or better; 44 px touch targets.
  - Visible focus rings; real buttons and links; colour never carries meaning on its own.
- **Copy:**
  - Plain, warm, sentence case. Name actions by what happens ("Reserve for 7:00 AM").
  - Prices in pesos with centavos (`₱35.00`).

## Logos

The brand mascot (December 2026) is the logo. Use the file that fits the size:

- `assets/logo/pidols-mascot-logo.png` (and `.webp`): the full figure, for heroes, promos and signage at 280 px tall or more, sitting on the bottom edge of a section.
- `assets/logo/pidols-mascot-badge.png`: the half-body mascot fading out at the waist, for the website header (132 px) and footer (160 px).
- `assets/logo/pidols-mascot-icon.png`: the half-body mascot on a butter square, for every app bar (52 px, 58 px on tablets, 36–48 px in the operations shell), app icons and favicons.
- Place it only through the design system's **`Logo` atom** (`variant` badge | icon | mascot; sizes `xs` 28, `sm` 36, `md` 48, `appbar` 52, `lg` 64, `header` 132, `footer` 160, `hero` 720, or a number). `SiteHeader`, `SiteFooter` (`homeHref`), `Hero` (`mascot` prop) and `AppShell` (`logoVariant`) compose it. In code, make one `<Logo>` component with the same props rather than placing `<img>` tags by hand.
- Every canvas screen uses it: the website navs and the SignIn panel mount `Pidols.Logo` (badge), the Home and Menu footers mount the `Pidols.SiteFooter` organism, all app screens pass the icon to `AppShell`, and the Home hero has the full mascot standing on its bottom edge (640 px, 300 px on phones).
- `pidols-logo-cutout.png` and `pidols-logo-original.png` are the **retired** illustrated lockup. No screen uses them; don't bring them back.
- Don't recolour or flip it, and never crop it to a head shot.

## Brand banner

The cover photo is one bakery scene with the full main logo (the mascot), art-directed per screen:

- **On the website and in the apps**, use the `BrandBanner` organism. It loads one scene per screen with `<picture>` (`banner-desktop.webp` 3:1 at 1024 px and up, `banner-tablet.webp` 2:1 at 600–1023 px, `banner-mobile.webp` 4:5 under 600 px), places the mascot through the `Logo` atom and sets the headline ("Mainit pa.") as live text with the `Display` atom. On phones the bread (`banner-mobile-front.webp`) is laid over the mascot so he stands behind the counter. Rebuild it as one component in code with the same layers and percentages (see its README); don't flatten it into one image.
- **For fixed images** (link previews, social covers, stories, print), use the ready-made files in `assets/banners/`: `pidols-banner-og-image.jpg` for `og:image`, plus Facebook, X, LinkedIn, story and website sizes, each with a `-logo-only` twin.
- Never crop the mascot to a head shot, recolour it or put words on the food or on him. To change the scene or a size, edit `tools/banners/specs.json` and run `tools/banners/compose.py`. That script only redraws images: if you move the mascot or the words in a website size (`web-desktop`, `web-tablet`, `web-mobile`), change the same percentages in the `ph-cover` rules in `design-system/source/components-src/bundle.css` and in the BrandBanner README's layout table, then rebuild the bundle, so the live component keeps the same layers and percentages as the images.
- Keep the headline short ("Mainit pa."). Headlines over 12 characters step down in size and wrap to two lines so they still end above the food.

## Payment logos

`assets/payment/` holds the GCash, Maya, Visa and Mastercard logos (SVG and PNG), unaltered. Show them only through `PaymentOption` (`logo`, or `logoSrc` and `secondLogoSrc`): white tile, Maya on black, Visa and Mastercard together on the card option, ₱ letter mark for cash. Don't recolour or redraw them; when Pidol's has a payment gateway, swap in the files from its merchant kit.

## Not settled yet

These are open questions. Ask before treating any of them as fact:

- **App prices:** the Bread Club and franchise app screens still use old sample prices; the website uses the real Manila Depot menu.
- **Bread Club:** plan prices and the rewards rules.
- **Branches:** branch addresses and the franchise hotline.
- **Franchise:** royalty, contract and territory terms.
- **Sample data:** all HQ console figures.
- **Photos:** every food and store photo is an AI-generated placeholder until the brand shoot.

## Rebuilding the component bundle

```bash
cd design-system/source
npm install
bash build.sh
```

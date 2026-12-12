Pidol's HQ is the design system for everything Pidol's Bakeshop ships: the **public website**, the **Premium Bread Club** customer app, and the operations platform: the **HQ console** and **franchisee portal** (desktop web), the **branch back-office** (landscape tablet in the bakeshop) and the **area-manager app** (iOS/Android on store visits). It should feel like a premium, modern Filipino bakeshop: warm, homey, trustworthy, "fresh every day". It should not feel like generic SaaS. Dense data stays legible, and every visual earns its place.

Start here, then read the sections in order: **Design principles**, **Summary and open decisions**, **Tokens**, **Atomic structure**, **Patterns**, **Data visualisation**, **Content**, **Accessibility and i18n**, **Governance**, **Brand expression and motion**. The system is organised atomically: *Foundations* (tokens, grounds, rhythm, motion) → *Atoms* → *Molecules* → *Organisms* → *Templates* → *Pages*. Live components are in `components/bundle.js` as `window.Pidols`.

## Principles

1. **Freshness is always visible.** Every product on a screen shows where it sits in its freshness window.
   - ✅ Put a `FreshnessTimer` or a `fresh` / `aging` / `day-old` `StatusPill` next to any product with stock.
   - ❌ Show a stock count without its age. 14 packs baked at 6:30 AM and 14 packs baked yesterday are different stock.
2. **Numbers you can act on.** Every metric shows its comparison (vs target, vs last year), its direction of good, and its unit.
   - ✅ "Wastage 4.1% · −0.6 pts vs last year" in `kpi-delta-up` because lower is better.
   - ❌ A bare "₱8.42M", or green for any increase whatever it measures.
3. **Built for the shop floor.** Branch screens work with flour-dusted hands, bright lights and flaky Wi-Fi.
   - ✅ `data-density="touch"` (48px controls, 16px text) and a `SyncIndicator` that always says where the data is. Offer the `bright` theme.
   - ❌ Hover-only affordances, 28px targets, or a spinner that blocks the baker when the connection drops.
4. **Right data, right person.** Scope and role decide what appears. When an action is locked, say why and who can do it.
   - ✅ Wrap role-dependent actions in `Can` with a reason ("Royalty waivers need a Franchise Manager"). Keep the `ScopeSwitcher` in the header.
   - ❌ Silently grey out buttons, or let a franchisee glimpse another franchisee's numbers.
5. **Warm, never cute.** The warmth comes from the logo colours, Fraunces headings and friendly Taglish where it's natural. Decoration doesn't carry it.
   - ✅ "All batches logged. Salamat!" in an `EmptyState` that celebrates a done day.
   - ❌ The mascot inside the product UI, gradients, emoji as icons, or jokes in error messages.

## Content fundamentals

- Write like a trusted head baker: plain, specific, kind. Use "you" for the reader and "we" for HQ. Never "the user".
- Sentence case everywhere: buttons, titles, menu items. Lead buttons with a verb and an object ("Approve batch", "Pay ₱210,620.48"), never "OK" or "Submit".
- English is the base language. Taglish fits greetings, encouragement and celebration ("Salamat!", "Ingat sa biyahe"). Keep it out of errors, money, legal text and instructions. Filipino is a full locale, not sprinkled words.
- Product names are proper nouns written exactly as on the price list: "Pandesal 25 pcs", "Double Cheese Bread 3 pcs", "Ensaymada Big". Branch names follow "Town – Landmark", with codes in `mono`: "Sto. Tomas – Poblacion `STB-01`".
- Numbers: `format.peso` gives ₱1.2M, ₱18,430.50 and −₱6,194.72. `format.pct` gives 32.4%, `format.pts` gives +0.6 pts, and `format.qty` gives 1,250 pcs. Dates look like 11 Dec 2026 and times like 6:30 AM, all in Asia/Manila.
- No emoji in the interface. The ✅/❌ marks appear only in these guidelines.

## Visual foundations

**Colour.** The brand comes from the logo: Pidol's Red `red-500` (#f01818, the wordmark), Bakeshop Orange `orange-400` (#ee8233, "BAKESHOP"), Sun Gold `gold-300` (#f8b02c, the sun) and Cocoa `cocoa-800` (#46281e, the outline). Warm greys come from `flour`.
- Build UI from **semantic** tokens only: `bg`, `surface`, `surface-sunken`, `surface-raised`, `ink`, `ink-muted`, `ink-subtle`, `border`, `border-strong`. Primitives (`red-600`, `flour-200`) exist only to feed semantic tokens.
- Red means two things: the primary action (`action-primary`, at most one per view) and danger (`danger-*`, always with an icon). Don't spend red on decoration.
- Orange is the data colour (`viz-1`, the sequential ramp `viz-seq-*`). Gold is for highlights and warnings. Pandan, gold, ube and red carry the freshness states `fresh-*`, `aging-*`, `dayold-*` and `waste-*`. Each one always comes with an icon and a word.
- Text on a coloured fill uses its `on-*` token (`on-action-primary`, `on-accent`, `on-warning-solid`), never a literal white.
- **Brand grounds** carry the website and the apps: `surface-oven` (heroes, story, rewards, the app tab bar), `surface-butter` (the bread menu, plans, today's numbers), `surface-ube` (the Bread Club) and `bg` (reading). Each has its own text and accent tokens (`on-surface-*`, `oven-accent`, `ube-accent`, `ink-crust`). See *Brand grounds* under Foundations.
- Three themes: `light` (default), `dark` ("oven": warm near-black `flour-975`) and `bright` (shop floor: pure surfaces, 7:1 text, 2px borders). Every text token meets 4.5:1 on its stated grounds in light and dark, and 7:1 in bright. Borders and focus rings meet 3:1.

**Type.** **Fraunces** (soft optical axis, `font-display`) sets page and card hero titles only (`display-xl` to `display-s`), and in Black (900) the brand headlines of the website and apps (`hero-xl` 172 to `hero-s` 40, `title-serif` 28) through the `Display` atom. **Plus Jakarta Sans** (`font-sans`) sets everything else: `heading-*`, `body*`, `caption`, `overline`. Its latin-ext subset carries the ₱ sign. Use **JetBrains Mono** (`font-mono`) for IDs: PO-2026-00412, `STB-01`.
- Every number in a column, tile or statement gets tabular figures: class `ph-num` and the `num-*` styles. Right-align numbers in tables.
- Don't set text smaller than 12px (`caption`). On touch density, body text is 16px (`touch-body`).

**Space and layout.** Use a 4-point scale from `space-1` (4px) to `space-20` (80px). Card padding follows density: `space-4` compact, `space-5` comfortable, `space-6` touch. The grid has 12 columns from `bp-md` up (8 on tablet portrait, 4 on mobile), gutters `grid-gutter-*`, and content capped at `content-max` (1440px).

**Density.** Set `data-density` = `compact` | `comfortable` | `touch` on any container. Components read `--ph-control-h` (28/36/48), `--ph-row-h` (32/44/56), `--ph-pad-x` and `--ph-font`. Hit areas never drop below `touch-target-min` (44px).

**Shape and depth.** Radii run `radius-xs` 4 (checkbox), `radius-md` 8 (controls), `radius-lg` 12 (cards), `radius-xl` 16 (modals) and `radius-pill` (pills, switches). Elevation is four warm-tinted shadows: `shadow-1` for cards, `shadow-2` for menus and popovers, `shadow-3` for modals and drawers, and `shadow-4` for toasts. Borders do most of the separating. Shadows mark things that float. In `bright`, shadows become solid outlines.

**Motion.** In the operations screens motion is quick and quiet. The website and apps add one orchestrated moment per page (the hero headline rising), reveals as content scrolls in, indicators that morph to a choice, numbers that count up and charts that draw; tokens `duration-morph`, `duration-reveal`, `duration-count`, `duration-ambient`, `ease-rise`, `ease-morph`. See *Motion* under Foundations. Use `duration-fast` 120ms for press and hover, `duration-base` 200ms for popovers, `duration-slow` 320ms for drawers, modals and toasts, and `duration-deliberate` 480ms once for a freshness change or sync complete. Easing is `ease-standard`, `ease-enter` on the way in and `ease-exit` on the way out. Under `prefers-reduced-motion` every duration is 0. Nothing loops except spinners and skeleton pulses, which slow down or stop.

**States.** Hover lays a `state-hover` overlay. Focus is a 2px `focus-ring` (asul blue) with a 2px gap, and it is never removed. Pressed uses `state-pressed`. Disabled uses `ink-disabled` on `surface-sunken`, and a locked action says why. Read-only fields get a dashed `border-strong` and a lock icon. Errors use `danger-fg` with an icon and the fix. Offline uses the `sync-offline-*` palette with a pending count. Every component guideline lists all nine states.

**Imagery.** Product photography, warm and lit from the upper left. Breads are shot on butter (#F0B04F) and ube items on ube (#5E33A2) so `FoodPhoto` can feather them into the same ground; heroes and the store are full-bleed and moody. The 35 photos in `assets/Photography/` (one per menu item, see the *Product library* card) are AI-generated placeholders until the brand shoot. The mascot logo belongs to brand moments (website header and footer, app headers, sign-in, print letterheads), never inside data views. No stock illustrations.

## Logo

The brand mascot (December 2026) replaces the earlier illustrated lockup everywhere. It comes in three files, one per job:

- `assets/Logos/pidols-mascot-logo.png`: the full figure, a photographic chef making an "OK" sign, on transparency (1122×1402). Use it large in heroes, promos and signage, sitting on the bottom edge of a section.
- `assets/Logos/pidols-mascot-badge.png`: the half-body mascot on transparency, fading out at the waist (1122×1400). Use it in the website header (132px tall, overhanging the bar) and footer (160px).
- `assets/Logos/pidols-mascot-icon.png`: the half-body mascot standing on the bottom edge of a butter square (1024×1024). Use it in every app bar (52px in the Bread Club and franchise apps, 58px on tablets, 36–48px in the operations shell), app icons and favicons.
- The brand cover is the **`BrandBanner`** organism (scene per screen + the full mascot + live headline). Ready-made covers for the website, link previews, Facebook, X, LinkedIn and stories are in Assets › Banners and the *Banner exports* card.
- Place it only through the **`Logo` atom** (`variant` badge | icon | mascot, named sizes `xs` 28 to `hero` 720). `SiteHeader`, `SiteFooter`, `Hero` (`mascot` prop) and `AppShell` compose it, so the sizes stay in one place. In a Design canvas mount it with `<x-import component-from-global-scope="Pidols.Logo" …>`.
- Never recolour or flip the mascot, crop it to a head shot or through the hands, or redraw the wordmark on the hat and apron. A vector wordmark and a one-colour version for receipts still need to come from Pidol's (see Summary). Until they do, set "Pidol's HQ" in Fraunces 600 beside the icon.

## Iconography

- Use **Lucide** line icons (ISC licence): 2px stroke on a 24px grid, `currentColor`, sizes `icon-sm` 16, `icon-md` 20 and `icon-lg` 24. All 76 in the bundle are listed in `Pidols.iconNames` and shown on the *Icon* card.
- Bakery meanings are fixed: croissant = fresh / product, wheat = proofing, flame = baking / oven, history = day-old, trash = wastage, truck = delivery / PO, store = branch, clipboard-check = QA audit, hand-coins = payment, cloud-off and wifi-off = offline, git-compare-arrows = sync conflict.
- Icon-only buttons always carry a label. Don't mix in another icon set or use filled icons. The SVGs in `assets/Icons/` are inked in `flour-900` (#2f2922) for use as images. In code, use `<Pidols.Icon>` so the icons inherit colour.

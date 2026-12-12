# Summary and open decisions

## What this system is

**Pidol's HQ** is one design language for the website, the customer app and four surfaces of the operations platform:

| Surface | Who | Device | Default density · theme |
| --- | --- | --- | --- |
| Public website | Customers, prospective franchisees | Desktop and phone web | brand grounds · `light` |
| Premium Bread Club app | Customers (Club members) | iOS and Android | `touch` · brand `AppShell` |
| HQ console | HQ Executive, Franchise Manager, QA Auditor | Desktop web | `comfortable` (analysts may pick `compact`) · `light` |
| Franchisee portal | Franchisee Owner | Desktop web, prints statements | `comfortable` · `light` |
| Branch back-office | Branch Supervisor, Baker, Cashier/Crew, Commissary receiving | Landscape tablet in the bakeshop | `touch` · `light` or `bright` |
| Area-manager app | Area Manager / Franchise Business Consultant | iOS and Android | `touch` · `light` / `dark` |

**What's inside**

- **Tokens** in three tiers: 92 primitive colours (7 ramps anchored on the logo, plus the warm `flour` neutrals), 96 semantic and 35 component colour tokens in 3 themes (light, dark "oven", bright "shop floor"). There are also 21 type styles in 4 groups, a 4-point spacing scale, radii, 4 elevations, motion (durations, easing, reduced motion), z-index, breakpoints and grid, and 3 density modes. Every text pair is contrast-checked in every theme.
- **Exports** live in `assets/Developer/`: the W3C DTCG token file (`pidols-hq.tokens.dtcg.json`), CSS custom properties with density, reduced-motion and a shadcn/ui bridge (`pidols-hq.tokens.css`), and a Tailwind preset (`tailwind-preset.js`).
- **66 live React components** in `components/bundle.js` (`window.Pidols`), arranged atomically: 17 atoms, 27 molecules and 22 organisms. They include 30 core components, 18 enterprise and bakery components (DataTable, KPI tile, charts, filter bar, ⌘K palette, scope switcher, approval timeline, audit log, branch map, bake board, freshness timer, wastage logger, permission-aware actions, offline sync indicator), and 18 brand and motion components for the website and apps (Logo, Display, Reveal, CountUp, Steam, FoodPhoto, ChipGroup, ProductTile, PromoCard, PlanCard, PaymentOption, HeroStat, SiteHeader, Hero, BrandBanner, SiteFooter, OrderTracker, PackagePicker). Each has a guideline covering anatomy, variants, sizes, all nine states, keyboard and ARIA, do/don't, and code.
- **4 templates** (marketing page, mobile app screen, branch tablet, HQ console) and **6 pages** use only the system: the website home and Bread Club home, plus the HQ Network Dashboard, the Franchisee Royalty Statement, Branch Daily Production & Wastage (tablet) and the Area Manager Store Visit / QA Audit (mobile).
- **Guidance** on patterns, data visualisation, content and glossary, accessibility and i18n, and governance.

**How to use it.** Load `tokens.css` (generated from `tokens.json`), then `components/bundle.css`, React 18 and `components/bundle.js`. Set `data-theme` and `data-density` on `<html>` or any container. In the production React + Tailwind + shadcn/ui codebase, import `pidols-hq.tokens.css` and add `tailwind-preset.js`. shadcn components then pick up Pidol's colours through the bridge variables (`--primary`, `--ring`…). Treat the bundle components as the reference implementation and the spec.

## Decisions to confirm

These assumptions drive values in the system. Each needs a yes or a correction from Pidol's.

| # | Assumption | Where it shows | Confirm with |
| --- | --- | --- | --- |
| 1 | **Brand colours are sampled from the logo image** you shared: red #f01818, orange #ee8233, gold #f8b02c, cocoa #46281e. White text on #f01818 is only 4.3:1, so buttons use the darker `red-600` #cd080d (5.8:1). | `red-*`, `orange-*`, `gold-*`, `cocoa-*`, `action-primary` | Official brand guide or Pantone/CMYK values |
| 2 | **No brand typeface was supplied.** Fraunces (headings) and Plus Jakarta Sans (UI) were chosen for warmth, tabular figures and the ₱ glyph. Both are SIL OFL. | `type.*`, `fonts/` | Brand owner |
| 3 | **The logo is a photographic mascot** (December 2026), supplied as raster only. A vector wordmark, a one-colour version for receipts and favicon sizes are still needed. | `assets/Logos/` | Brand agency |
| 4 | **Network size and mix**: the sample shows 22 branches (2 company-owned) across NCR, North Luzon, South Luzon and VisMin. Real outlet count, own-vs-franchise mix, areas and codes are unknown. | `Pidols.sample`, map, dashboards | Franchise team |
| 5 | **Fees**: royalty 5% and marketing fund 2% of net sales, monthly, VAT 12% on fees, due on the 15th, 2% late fee after 7 days. | Royalty statement | Franchise Agreement template, Finance |
| 6 | **Net sales** = gross POS sales less senior/PWD discounts and returns, VAT-exclusive, delivery-app sales included at gross. | KPI definitions, statements | Finance |
| 7 | **Freshness windows**: Pandesal 8 h, breads 10 h, pastries 12 h, cakes 24 h. "Aging" is the last 25% of the window. Day-old items go to a labelled discount tray. | `FreshnessTimer`, shelf, audits | Operations / QA |
| 8 | **Prices and costs** in the samples are illustrative (e.g. Pandesal 25 pcs ₱75). | Samples only | Price list owner |
| 9 | **QA audit**: 5 sections, pass mark 80%, a Fail needs a finding, a photo, an owner and a due date. | Store-visit screen | QA lead |
| 10 | **Payment rails** for royalties: bank transfer (InstaPay/PESONet), GCash for Business, check pick-up. | Royalty statement | Finance |
| 11 | **Offline conflict policy**: quantities merge field by field. If two devices edit the same field, the later timestamp wins and the earlier value stays in the audit log. Money and approvals need a connection. | Patterns › Offline | Engineering |
| 12 | **Languages**: English is the default UI and Filipino a full locale. Taglish appears only in warm microcopy. Who translates and approves Filipino strings? | Content | Marketing / HR |
| 13 | **Bright "shop floor" theme** is an addition for tablets under strong lights (7:1 text, 2px borders). | Themes | Branch pilots |
| 14 | **Delivery apps** (foodpanda, GrabFood) arrive through a POS or aggregator integration as order channels, not separate screens. | Sales data model | Engineering |
| 15 | **Icons** are Lucide (ISC licence). A custom bakery icon set could replace the bakery glyphs later. | Iconography | Brand owner |

## The data model the system covers

Hierarchy **HQ › Region › Area › Franchisee › Branch** (kiosk, inline, standalone) drives the `ScopeSwitcher`, role scope and every export header. Lifecycles have one shared vocabulary in `Pidols.STATUS`, so each state has one word, one icon and one tone everywhere:

- **Branch:** Prospect → Signed → Pre-opening → Open → Suspended → Closed
- **Purchase order:** Draft → Submitted → Approved / Rejected → Delivered → Reconciled
- **Bake batch:** Planned → Proofing → Baking → Ready → Sold out / Day-old
- **Freshness:** Fresh → Aging → Day-old · Wastage · Bad order
- **Finance and QA:** Due · Paid · Partially paid · Overdue · Passed · Needs action · Failed
- **Sync:** Synced · Pending sync · Conflict

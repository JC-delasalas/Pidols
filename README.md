# Pidol's Bakeshop

The website, **Premium Bread Club** customer app, **franchise partner app** and **HQ console** for Pidol's Bakeshop,
as one app, **Pidol's Bakeshop**, built with Next.js 16 + React 19 + TypeScript front-end. It runs today on an in-browser mock API and is ready for a NestJS
backend.

**Live:** https://pidols-alpha.vercel.app · **Docs:** [docs/](docs/README.md) · **Security:** [SECURITY.md](SECURITY.md)

[![CI](https://github.com/Velxsyra/Pidols-Bakeshop/actions/workflows/ci.yml/badge.svg)](https://github.com/Velxsyra/Pidols-Bakeshop/actions/workflows/ci.yml)

## Quick start

Needs Node.js 20.9 or newer.

```bash
npm ci
npm run dev        # http://localhost:3000, hot reload
```

Production build (the PWA, offline mode and Install button only work here):

```bash
npm run build
npm start          # http://localhost:3000
```

| Command | |
|---|---|
| `npm run dev` | dev server |
| `npm run build` / `npm start` | production build and server |
| `npm run check` | build and typecheck, as CI does |
| `npm run audit:deps` | dependency vulnerability audit |

## What's inside

- **Website**: home, full menu (`/menu`, real prices from the Pidol's menu), store finder, franchise page with a working application form.
- **Premium Bread Club** (customers): tabs Home, Menu, Rewards, Plan, Me. Home has promos, "Mainit pa" out-of-oven times, the active order, categories, bestsellers, order again, deals and rewards progress. Menu is the full Pidol's menu (about 50 items with photos, flavours and sizes, real prices). Rewards has Suki tiers, a points catalogue and vouchers used at checkout. Plus the bread plan, order tracking and account.
- **Partner app** (branch team and franchisees): today with a "needs your attention" list, bake board (tablet), Club pre-orders to pack, stock and restocking, shelf and wastage, account. Under **More**:
  - **Order supplies** from the commissary, with "add everything that's low", tracking and receiving deliveries.
  - **Permits and audits**: permits, certificates, contracts, health certificates (upload renewals for HQ review), QA findings to fix.
  - **SOPs and brand**: operations manual, recipes, food safety, brand assets, with "I've read this" acknowledgements.
  - **Training**: courses with lessons and quizzes, and the team's completion.
  - **News from HQ**: announcements, polls and two-way feedback.
  - **Royalties and fees** (franchisee): monthly statements, recording payments, POS / accounting / e-wallet / bank connections.
  - **Unit reports** (franchisee): sales, costs, margin and wastage side by side for each branch.
  - **Marketing** (franchisee): approved campaign templates, local promos sent for approval, leads and customers.
  - **Opening checklist** for branches that haven't opened yet.
  - Franchisees with several branches switch between them with the **Branch** picker.
- **HQ portal**: network overview with franchise health, branches, unit reports, supply orders, compliance (document review, inspections, agreements), SOPs and brand (publish new versions), franchise pipeline with site approvals, openings, royalties and fees, training, announcements and feedback, marketing approvals, audit log, team and access.
- **Login with Velxsyra** (OAuth 2.0 + PKCE, mocked for now) and a **Powered by Velxsyra** badge on every app.

## Repository layout

```
.github/          CI (build, typecheck, dependency audit), Dependabot, PR and issue templates
android/          the Android app (APK): Bubblewrap config and how to rebuild and sign it
design/           design source of truth: design system, approved screens (canvas/*.dc.html), brand assets
docs/             architecture, development, deployment, API contract, security, accessibility, audits
public/           images, icons, fonts, service worker, offline page
scripts/          build helpers
src/
  app/            routes (App Router): thin files that render a view
  auth/           session context and route guard
  components/     auth/ · feedback/ · layout/ · pwa/ · ui/
  design-system/  Pidol's HQ design system: typed wrappers (index.ts) and the vendored bundle
  hooks/  lib/    small hooks and helpers (format, limits, safe redirects, router)
  services/       the one Api interface: mock/ (default) and http/ (NestJS)
  styles/         tokens, design system CSS, shared app.css, one stylesheet per screen in pages/
  views/          screens: site/ · club/ · partner/ · hq/ · auth/ · app/ · system/
```

Details and conventions: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md). Visual rules: [design/CLAUDE.md](design/CLAUDE.md).

## Demo accounts

Open http://localhost:3000/signin and pick one under **Try a demo account**, or sign in by hand:

| Person | Role | Sign in | Sees |
|---|---|---|---|
| Maria Santos | Customer | Mobile `0917 123 4567`, code `123456` | Bread Club app |
| Rico Dimaculangan | Branch team | `rico@demo.pidols.ph` / `pidols-demo` | Partner app, no sales or royalties |
| Ramon Malvar | Franchisee (3 branches) | `ramon@demo.pidols.ph` / `pidols-demo` | Partner app with royalties, reports and marketing |
| Carla Reyes | Franchisee (opening soon) | `carla@demo.pidols.ph` / `pidols-demo` | Partner app with the opening checklist |
| Lorna Bautista | HQ viewer | `lorna@demo.pidols.ph` / `pidols-demo` | HQ portal, read only |
| Jun Villanueva | HQ manager | `jun@demo.pidols.ph` / `pidols-demo` | HQ portal, can approve sites |
| Teresa Pidol-Ocampo | HQ admin | `teresa@demo.pidols.ph` / `pidols-demo` | Everything, including Team and access |

**Login with Velxsyra** opens a stand-in Velxsyra consent page where you pick any of these people.

Things to try: place an order as Maria, sign in as Rico and mark it packed, then go back to Maria's order. Approve the Imus site as Jun (Lorna can see it but can't approve). Switch someone off as Teresa and see they can't sign in.

Franchise flows: as Ramon, open **Stock**, tap "Order what's low", send the order, then approve and dispatch it as Jun in **HQ → Supply orders**, and mark it received as Ramon. Upload the renewed sanitary permit in **More → Permits and audits** and approve it as Jun in **HQ → Compliance**. Record the royalty payment in **More → Royalties and fees** and watch it turn paid in **HQ → Royalties and fees**. Post an announcement with a poll as Jun and answer it as Rico. As Carla, submit opening steps and approve them in **HQ → Openings**. **Reset demo data** on the sign-in page puts everything back.

Demo data is saved in your browser (localStorage) and resets each day. Each browser has its own copy: a cross-role demo (Maria orders on a phone, Rico packs on a tablet) only works when both roles use the same browser, for example in two tabs. Signing in as a different role in another tab of the same browser shares the same data.

## Android app

An Android app (APK, 3.4 MB) opens the site full screen with its own icon. Get it from **Download the app** in the top navbar or
footer, the **Get the Pidol's Bakeshop app** card (home page, sign-in, Me / Account), or https://pidols-alpha.vercel.app/downloads/pidols-bakeshop.apk. It updates with the website. How to rebuild
and sign it: [android/README.md](android/README.md).

## Backend (NestJS)

Nothing in the screens changes when the backend arrives: they only call `api.*` from `src/services`. Set
`NEXT_PUBLIC_API_MODE=http` and `NEXT_PUBLIC_API_BASE_URL` (see `.env.example`). The REST contract is in
[docs/API.md](docs/API.md); what the backend must enforce is in [docs/SECURITY.md](docs/SECURITY.md). HTTP builds leave
out the mock and every demo account.

## Quality bar

- **Accessibility:** WCAG 2.2 AA, 44 px touch targets, keyboard and screen reader friendly, reduced motion, reflow to
  320 px. See [docs/ACCESSIBILITY.md](docs/ACCESSIBILITY.md).
- **PWA:** manifest with maskable icons and shortcuts, offline pages, update prompt, and an Install button on sign-in
  for every device (one tap on Android and desktop Chrome/Edge, step-by-step on iPhone, iPad and Mac Safari).
- **Security:** strict headers and CSP, no secrets in the bundle, safe redirects, encoded API paths, input limits.
  Independently audited; see [docs/SECURITY.md](docs/SECURITY.md).

## Deploying

Every push to `main` of `JC-delasalas/Pidols-Bakeshop` deploys to Vercel; `Velxsyra/Pidols-Bakeshop` is kept identical.
See [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md).

## Contributing

Read [CONTRIBUTING.md](CONTRIBUTING.md). Report security problems privately: [SECURITY.md](SECURITY.md).

## Notes

- Prices, plan contents and HQ figures marked as samples or `[CONFIRM]` are placeholders from the design.
- Food and store photos are AI-generated placeholders until the brand shoot.

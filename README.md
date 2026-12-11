# Pidol's Bakeshop web app (front-end)

Next.js 16 + TypeScript front-end for Pidol's Bakeshop, built from the Pidol's HQ design canvas:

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

The backend will be NestJS. Until then, a mock API runs in the browser. See [docs/API.md](docs/API.md) for the REST contract the NestJS API should implement.

## Run it

Needs Node.js 20.9 or newer.

```bash
npm install
npm run dev          # http://localhost:3000, hot reload
```

Production build (this is what the PWA and offline mode use; the service worker only registers in production):

```bash
npm run build
npm start            # http://localhost:3000
```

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

## Project layout

```
src/app/            Next.js routes (App Router). /club, /partner and /hq are guarded by role.
src/views/          Screens (client components) used by the routes.
src/components/     Shells, Velxsyra button and badge, demo picker, toasts, PWA prompts.
src/services/       Api interface, types (DTOs), roles, mock API and HTTP (NestJS) API.
src/vendor/         Pidol's HQ design system bundle (window.Pidols).
src/styles/         Design tokens, design system CSS, per-screen CSS, app.css.
public/             Images, icons, fonts, service worker (sw.js), offline page.
docs/API.md         REST contract for the NestJS backend.
```

## Repository layout

- The Next.js app is at the repository root, so Vercel builds it with no extra settings (framework preset: Next.js, build `npm run build`).
- `design/` holds the Pidol's HQ design system, the approved screens (`design/canvas/*.dc.html`) and the brand assets (`design/assets`). Read `design/CLAUDE.md` before changing anything visual. The app's copies of the logos, photos and component bundle live in `public/` and `src/vendor/`.

## Deploying

The repository is connected to Vercel: every push to `main` deploys to production, and every other branch or pull request gets a preview URL. No environment variables are needed while the app runs on the mock API.

## Switching to the NestJS API

Copy `.env.example` to `.env.local` and set:

```
NEXT_PUBLIC_API_MODE=http
NEXT_PUBLIC_API_BASE_URL=http://localhost:4000/api/v1
```

Nothing in the screens changes: they only call `api.*` from `src/services`.

## Accessibility and PWA

- Target: WCAG 2.2 AA. Checked with axe-core on every screen and role (0 violations), Lighthouse accessibility 100 on public pages.
- Skip links, focus moved to the main content after each navigation, page titles per screen, 24px+ targets, reduced-motion support, reflow down to 320px, forced-colors support.
- PWA: web manifest with maskable icons, shortcuts and screenshots; service worker with offline pages and an "update ready" prompt; install button where the browser supports it. Chrome reports no installability errors.

## Brand

Logos, product photos, menu items and the design-system bundle come from the Pidol's design repo (`GitHub/Pidols`: `assets/`, `canvas/Menu.dc.html`, `design-system/components/bundle.*`). The brand mascot is placed with the design system's `Logo` atom: the badge on the website, the butter-square icon in app bars and app icons, the full figure in the home hero. `src/vendor/pidols-ds.js` is the design-system bundle with four small accessibility patches (see its first line).

## Notes

- Prices, plan contents and HQ figures marked as samples or `[CONFIRM]` are placeholders from the design.
- Screens render on the client because the design-system bundle needs the browser. Server rendering of the public pages can come later for faster first paint.

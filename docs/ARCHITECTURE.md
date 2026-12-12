# Architecture

How the Pidol's front-end is put together, and where to change what.

## At a glance

```
Browser ──► Next.js 16 (App Router, React 19, TypeScript)
              │
              ├─ src/app/         routes: thin files that pick a view and set metadata
              ├─ src/views/       screens, one folder per product (site, club, partner, hq, auth)
              ├─ src/components/  shared building blocks (layout, pwa, feedback, ui, auth)
              ├─ src/design-system/  Pidol's HQ design system (vendored React bundle + typed wrapper)
              └─ src/services/    the one `Api` interface
                     ├─ mock/  runs in the browser, data in localStorage (default)
                     └─ http/  calls the NestJS backend (NEXT_PUBLIC_API_MODE=http)
```

There is **no backend yet**. Every screen talks to `api` from `src/services`, which is the mock today and the NestJS
client tomorrow. Switching is one environment variable; no screen changes. The REST contract the backend must implement
is in [API.md](API.md).

## Products and routes

| Product | Routes | Who | Shell |
|---|---|---|---|
| Website | `/`, `/menu`, `/franchise`, `/privacy` | everyone | site header and footer |
| Sign-in | `/signin`, `/auth/velxsyra/*` | everyone | split page |
| Premium Bread Club | `/club`, `/club/menu`, `/club/bag`, `/club/checkout`, `/club/rewards`, `/club/plans`, `/club/account`, `/club/orders/[id]` | `customer` | `ClubShell` (phone app; side menu from 900 px) |
| Partner app | `/partner/*` (today, production, orders, stock, supplies, compliance, library, training, news, finance, reports, marketing, opening, account) | `branch_staff`, `franchisee` | `PartnerShell` |
| HQ console | `/hq/*` (overview, branches, reports, supply, compliance, library, pipeline, onboarding, royalties, training, comms, marketing, audit, team) | `hq_viewer`, `hq_manager`, `hq_admin` | `HqShell` (desktop console) |
| App entry | `/app` | installed PWA start URL | sends people to their home |

Each route file is a few lines: it sets `metadata` and renders one view, for example
`src/app/club/rewards/page.tsx` → `src/views/club/ClubRewards.tsx`.

## Folder hierarchy

```
.
├─ .github/                 CI workflow, Dependabot, PR and issue templates
├─ android/                 the Android app (Trusted Web Activity): Bubblewrap config, rebuild and signing steps
├─ design/                  design source of truth: design system docs, approved canvas screens, brand assets (not shipped)
├─ docs/                    this documentation (index: docs/README.md)
├─ public/                  static files served as-is: images, icons, fonts, sw.js, offline.html
├─ scripts/                 build helpers (wrap-ds.mjs wraps the design-system bundle for server rendering)
└─ src/
   ├─ app/                  Next.js routes, layout, providers, manifest, robots, sitemap
   ├─ auth/                 AuthContext (session) and RequireAuth (route guard by permission)
   ├─ components/
   │  ├─ auth/              Login with Velxsyra button, demo account picker
   │  ├─ feedback/          toasts
   │  ├─ layout/            app shells (Club, Partner, HQ), skip link, focus on route change
   │  ├─ pwa/               install button and card, update prompt, offline banner
   │  └─ ui/                ShowMore (progressive disclosure)
   ├─ design-system/        index.ts (typed wrappers of the components), vendor/ (the bundle), vendor.d.ts
   ├─ hooks/                useApi, useTitle
   ├─ lib/                  small pure helpers: format, limits, safeNext, router, flags
   ├─ services/             Api interface, DTO types, roles and permissions, catalog, mock/, http/
   ├─ styles/               tokens.css, ds.css (design system), app.css (shared), pages/*.css (one per screen)
   └─ views/
      ├─ site/  club/  partner/  hq/  auth/  app/
      └─ system/            Forbidden (403) and NotFound (404)
```

Rules of thumb:

- A **route** never contains UI logic; put it in a **view**.
- A **view** that more than one product uses moves to **components**.
- Anything that talks to data goes through **`api`**; views never touch `localStorage` or `fetch` directly.
- Styles: tokens first (`tokens.css`), then the design system (`ds.css`), then `app.css`, then one file per screen in
  `styles/pages/`. Don't hard-code colours; use the tokens (see `design/CLAUDE.md`).

## Data flow

1. A view calls `useApi(() => api.club.vouchers(), [])` or an action such as `api.club.saveCart(cart)`.
2. **Mock mode** (`src/services/mock`): the call checks the session's permissions the way a server would, reads and writes
   the demo database in `localStorage` (`pidols.mockdb`, versioned by `DB_VERSION`), and notifies subscribers so every
   open screen updates. Every call first passes a length check (`src/lib/limits.ts`), like a validation pipe.
3. **HTTP mode** (`src/services/http`): the same calls go to `NEXT_PUBLIC_API_BASE_URL` with `Authorization: Bearer`,
   and errors map to the UI's states (400 field errors, 401 → sign-in, 403 → "not for your role").

## Authentication and roles

- `AuthContext` keeps the `Session` (`pidols.session` in mock mode). Roles and permissions live in
  `src/services/roles.ts` and are mirrored in [API.md](API.md).
- `RequireAuth` guards `/club`, `/partner` and `/hq`: signed out → `/signin?next=…`, wrong role → 403 page.
  `safeNext()` only allows redirects back into this site.
- **The guards are for the interface only.** The real security boundary is the backend: every NestJS route must check the
  token and permission itself. See [SECURITY.md](SECURITY.md).
- Login with Velxsyra is OAuth 2.0 authorization code + PKCE. In mock mode it opens a stand-in consent page.

## Rendering, PWA and offline

- Public pages render on the server (the design-system bundle is wrapped by `scripts/wrap-ds.mjs` so it can render
  without `window`). App screens are client components behind `RequireAuth`.
- `public/sw.js` pre-caches the app shell and public pages, serves static assets stale-while-revalidate, and shows
  `offline.html` when there's no network. It only registers in production builds. `UpdatePrompt` offers a reload when a
  new version is waiting.
- `src/app/manifest.ts` is the web app manifest. The install offer is caught by an inline script in the root layout
  before the app loads, and used by `InstallCard` / `InstallButton` (`src/components/pwa`).

## Design system

The Pidol's HQ design system is a prebuilt React bundle (`src/design-system/vendor/pidols-ds.js`), copied from `design/`.
`src/design-system/index.ts` exposes each component (`Button`, `Modal`, `AppShell`, …) with a small wrapper, plus the
`TextField` that adds character limits. A few WCAG fixes are patched into the bundle; they're listed in its header
comment. Rules for colour, type, photos, motion and copy are in `design/CLAUDE.md` and `design/design-system/`.

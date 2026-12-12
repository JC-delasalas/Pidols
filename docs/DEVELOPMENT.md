# Development

## Requirements

- Node.js **20.9 or newer** (see `.nvmrc`), npm 10.
- Git with long paths enabled on Windows (`git config core.longpaths true`).

## Set up

```bash
git clone https://github.com/Velxsyra/Pidols-Bakeshop.git
cd Pidols-Bakeshop
npm ci
cp .env.example .env.local     # optional: the defaults run the demo with the mock API
npm run dev                    # http://localhost:3000
```

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Dev server with hot reload on port 3000. The service worker does not register in dev. |
| `npm run build` | Production build (Turbopack). Fails on type errors. |
| `npm start` | Serves the production build on port 3000. Use this to test the PWA, offline mode and install. |
| `npm run typecheck` | TypeScript only, no build. |
| `npm run check` | Typecheck, then build: what CI runs. |
| `npm run audit:deps` | `npm audit` for production dependencies. |

## Environment variables

All are public (`NEXT_PUBLIC_*` is compiled into the browser bundle), so **never put a secret in one**.

| Variable | Default | Use |
|---|---|---|
| `NEXT_PUBLIC_API_MODE` | `mock` | `mock` runs the in-browser demo; `http` calls the NestJS API. |
| `NEXT_PUBLIC_API_BASE_URL` | `http://localhost:4000/api/v1` | Base URL of the NestJS API (also added to the CSP `connect-src`). |
| `NEXT_PUBLIC_VELXSYRA_AUTHORIZE_URL` | Velxsyra's authorize endpoint | Login with Velxsyra, HTTP mode only. |
| `NEXT_PUBLIC_VELXSYRA_CLIENT_ID` | `pidols-web` | Public OAuth client id (PKCE, no client secret). |

`.env*` files are git-ignored except `.env.example`.

## Demo data

The mock API keeps its data in your browser (`localStorage` → `pidols.mockdb`) and resets daily. **Reset demo data** on
the sign-in page restores it. Demo accounts and their passwords are listed in the README; they only exist in mock mode.

## Conventions

- **TypeScript strict.** Shared shapes live in `src/services/types.ts`.
- **Imports** use the `@/` alias for anything outside the current folder (`@/components/feedback/Toasts`).
- **One screen, one view file, one stylesheet** (`src/views/club/ClubRewards.tsx` + `src/styles/pages/clubrewards.css`).
- **Design system first.** Use `@/design-system` components and the tokens; read `design/CLAUDE.md` before visual work.
  One red primary action per screen, Fraunces for headlines only, 44 px touch targets, `prefers-reduced-motion`.
- **Long lists** use `ShowMore` (`@/components/ui/ShowMore`): show a few, then "Show all N".
- **Text inputs** get a character limit automatically through the design system `TextField`; add new kinds of field to
  `src/lib/limits.ts`, and the backend enforces the same table.
- **Copy**: plain, warm, sentence case; prices as `₱35.00`; name actions by what happens.
- **Accessibility** is part of done: see [ACCESSIBILITY.md](ACCESSIBILITY.md).

## Branches and commits

- `main` is production: every push deploys to Vercel (https://pidols-alpha.vercel.app).
- Work on a branch (`feat/…`, `fix/…`, `docs/…`), open a pull request, and let CI pass before merging.
- Keep both GitHub remotes in step: `Velxsyra/Pidols-Bakeshop` and `JC-delasalas/Pidols-Bakeshop` (Vercel deploys from the
  latter). Fast-forward only; never force-push `main`.

## Checking your change

Before you open a pull request:

1. `npm run check` passes.
2. You looked at the screen at 390 px (phone), 768 px (tablet) and 1440 px (desktop), and at 320 px for anything with
   text in a row.
3. Keyboard: you can reach and use every control, focus is visible, and Esc closes dialogs.
4. No new console errors, and nothing scrolls sideways.

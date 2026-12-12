# Deployment

## Where it runs

| | |
|---|---|
| Host | Vercel, project **pidols** in the team *JC Portfolio's projects* |
| Production URL | https://pidols-alpha.vercel.app |
| Deploys from | `main` of `github.com/JC-delasalas/Pidols-Bakeshop` (Git integration) |
| Mirror | `github.com/Velxsyra/Pidols-Bakeshop` (`main` kept identical) |
| Framework preset | Next.js; build `npm run build`; output managed by Vercel; Node 20+ |

Every push to `main` builds and goes live in about a minute. Pull request branches get preview URLs.

## Release checklist

1. CI is green on the pull request (typecheck, build, dependency audit).
2. Merge to `main` (fast-forward or squash). Push the same commit to both remotes.
3. Watch the deployment: `vercel ls pidols --scope jc-portfolios-projects` until it is **Ready**.
4. Smoke-test the live site: `/`, `/menu`, `/signin` → a demo account → `/club`, `/partner`, `/hq`.
5. If something is wrong, promote the previous deployment in the Vercel dashboard (Instant Rollback), then fix forward.

## Environment variables on Vercel

Set them in *Project → Settings → Environment Variables* (Production and Preview). Today none are needed: the defaults
run the mock API. When the NestJS backend exists:

```
NEXT_PUBLIC_API_MODE=http
NEXT_PUBLIC_API_BASE_URL=https://api.pidols.ph/api/v1
NEXT_PUBLIC_VELXSYRA_AUTHORIZE_URL=…
NEXT_PUBLIC_VELXSYRA_CLIENT_ID=pidols-web
```

These are public by design. Server secrets (database, OAuth client secret, payment keys) belong to the backend only.

## Security headers

`next.config.ts` sends a Content Security Policy, `Strict-Transport-Security`, `X-Frame-Options: DENY`,
`X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy` and `Cross-Origin-Opener-Policy` on every
response, and turns off `X-Powered-By`. When the API moves to its own origin, `NEXT_PUBLIC_API_BASE_URL` is added to
`connect-src` automatically. See [SECURITY.md](SECURITY.md).

## Service worker updates

`public/sw.js` has a `VERSION` constant. Bump it when the list of pre-cached pages changes, so old caches are cleared.
Users see "A new version is ready" and reload into it.

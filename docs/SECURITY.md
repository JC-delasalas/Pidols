# Security

The front-end is public: anything shipped to the browser can be read by anyone. So the rule is simple: **the browser
holds no secrets and makes no security decisions that matter.** The backend enforces access; the front-end keeps users
safe from each other and from tricks (redirects, injection, clickjacking).

## What the front-end does

| Area | Control | Where |
|---|---|---|
| Secrets | No secrets in the repo or the bundle. Only public `NEXT_PUBLIC_*` values (API mode, API URL, OAuth client id). `.env*` and `.vercel` are git-ignored. | `.gitignore`, `.env.example` |
| Headers | CSP (`default-src 'self'`, `frame-ancestors 'none'`, `object-src 'none'`, `base-uri`, `form-action`), HSTS (Vercel), `X-Frame-Options: DENY`, `nosniff`, `Referrer-Policy`, `Permissions-Policy`, `Cross-Origin-Opener-Policy: same-origin`, no `X-Powered-By`. | `next.config.ts` |
| Source | No source maps in production; no `eval`, `new Function` or `innerHTML` in our code. | build output |
| Redirects | `safeNext()` only allows paths on this site (rejects `//host`, `/\host`, control characters). The stand-in Velxsyra page only ever returns to `/auth/velxsyra/callback`. | `src/lib/safeNext.ts`, `src/views/auth/VelxsyraAuthorize.tsx` |
| API paths | Every id put into an API path must match `[A-Za-z0-9_-]{1,64}` and is URL-encoded, so a crafted link can't send a user's token to another endpoint. | `seg()` in `src/services/http/index.ts` |
| Links from data | Promo links must be on-site paths. External links use `rel="noopener noreferrer"`. | `ClubHome.tsx` |
| Escaping | React escapes text. The design-system `Icon` escapes its label (patched in the vendored bundle). | `src/design-system/vendor` |
| Input limits | Every text field has a maximum length and counter; the mock API refuses longer strings, including nested API groups. The backend must enforce the same table. | `src/lib/limits.ts` |
| Demo mode | Demo accounts, demo codes and passwords exist only in the mock. HTTP builds don't bundle the mock, don't show demo accounts or hints, and never call demo endpoints. | `src/services/index.ts`, `SignIn.tsx`, `http/index.ts` |
| Service worker | Caches the public shell and static files. Sign-out sends `PURGE`, which deletes cached pages on that device. | `public/sw.js`, `AuthContext.tsx` |
| Dependencies | Few dependencies (next, react, react-dom). CI runs `npm audit` (production, high and above); Dependabot opens weekly updates. | `.github/` |

## What the NestJS backend must enforce

The route guards in the front-end (`RequireAuth`) only decide which screen to show. Anyone can edit their browser's
storage, so **every** rule below must be checked on the server:

- **Authentication and permissions on every route.** Take the user's role and branches from the server-side session,
  never from the request body (ignore any `as` field on sign-in).
- **Ownership and scoping**: branch scoping on every `/branches/:b/*`; ownership on `/me/*`, `/orders/:id`,
  `/statements/:id`, `/documents/:id`, `/inspections/:id`, `/supply-orders/:id`, `/leads/:id`, `/batches/:id`.
- **Audience checks** on single items (library documents, courses), not only on lists.
- **Role changes**: `hq:admin` only, never on your own account, validated against the role list.
- **No demo endpoints**: don't build `/auth/demo` or `/auth/demo-accounts`, and never return an OTP to the client.
- **OTP**: random codes, short expiry, rate limits per phone and per IP, lockout after failed attempts.
- **Passwords**: argon2 or bcrypt, rate limits, the same error whether or not the account exists.
- **Login with Velxsyra**: exact `redirect_uri` match, single-use codes, PKCE S256 checked on the server, `state` checked.
- **Validation**: the `LIMITS` table from `src/lib/limits.ts` in DTOs, plus enums and number ranges (prices,
  quantities, scores).
- **Uploads**: size and type checks (magic bytes), malware scan, storage outside the web root, signed URLs.
- **Sessions**: prefer an `HttpOnly; Secure; SameSite=Lax` cookie over a bearer token in Web Storage, with CSRF
  protection. When that lands, the front-end stops storing the token, and the CSP moves to nonces so
  `'unsafe-inline'` can be dropped from `script-src`.
- **CORS**: an explicit list of allowed origins; no wildcard with credentials.
- **Audit log**: written by the server, not the client.

## Contributor rules

- Never commit `.env*` files, tokens, keys, real customer data or screenshots that show them.
- Use your GitHub `noreply` email for commits on public repositories
  (`git config user.email <id>+<user>@users.noreply.github.com`).
- New dependencies need a reason in the pull request; prefer none.
- Anything that renders HTML from data, builds a URL from data, or redirects must be reviewed against this page.

## Audit history

| Date | Scope | Result |
|---|---|---|
| 2026-12-12 | Independent security review: git history, live site, headers, XSS, redirects, storage, dependencies | 0 critical. Fixed: open redirect on the stand-in Velxsyra page; demo sign-in paths in production builds; unencoded ids in API paths; nested API calls skipping the length check; unescaped icon label; course audience check; promo link check; service-worker purge on sign-out; COOP header. Open: token storage and CSP nonces (with the backend), personal email in public commit history. |
| 2026-12-11 | Independent UX, accessibility and function audit | See [audits/2026-12-11-ux-audit.md](audits/2026-12-11-ux-audit.md). |

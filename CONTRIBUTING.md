# Contributing

Thanks for helping build Pidol's. This page is the short version; details are in [docs/](docs/README.md).

1. **Read the design rules** before any visual change: [`design/CLAUDE.md`](design/CLAUDE.md). The design system wins
   over any single screen.
2. **Set up** with [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md): `npm ci`, `npm run dev`.
3. **Branch** from `main`: `feat/…`, `fix/…`, `docs/…`, `chore/…`.
4. **Keep the structure**: routes in `src/app`, screens in `src/views/<product>`, shared pieces in
   `src/components/<area>`, data only through `api` (see [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)).
5. **Check before you push**: `npm run check`, then look at phone, tablet and desktop sizes and use it with the keyboard
   ([docs/ACCESSIBILITY.md](docs/ACCESSIBILITY.md)).
6. **Never commit secrets** or real customer data. `.env*` files stay local. See [SECURITY.md](SECURITY.md).
7. **Open a pull request** with the template filled in. CI must pass. `main` deploys to production on merge.

One rule for people and AI assistants alike: one person or session per change. If someone else is already on it, pick
something else or coordinate, so the same feature isn't built twice.

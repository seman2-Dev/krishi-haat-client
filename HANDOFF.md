# Handoff - krishihaat-client, Phase 4

**State:** roadmap Phase 4 (frontend foundation and design system) complete locally. Phases 5-12 not started. Waiting for explicit approval before Phase 5.

## You need to do
1. Push this repo to **your own** GitHub (`git remote add origin <your-repo-url> && git push -u origin main`). I never connect to GitHub.
2. Create `.env.local` from `.env.example` (no secrets are needed).
3. (Optional now, needed at Phase 11) import the repo into Vercel (free plan) and set `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_APP_URL`, `API_ORIGIN` **before the first build** (`API_ORIGIN` is baked into the rewrite at build time). Do not set `ENABLE_STYLEGUIDE` in production.
4. Replace the footer placeholder contact details before submission.
5. When ready, push the server too and send me the CI results; MongoDB-dependent rows stay 🟡 until then.

## Verify yourself
`npm ci && npm run verify && npm run test:e2e`

## npm audit (reported, NOT fixed)
`npm audit` (2026-12-20) reports 3 findings: postcss <= 8.5.22 (high, nested inside `next`), zod < 4.6.6 (high) and one moderate. `npm audit fix --force` would force breaking upgrades (Next major / zod 4), which I did not apply without approval; the server also pins zod 3. I have not assessed exploitability beyond reading the advisory titles. Decide on upgrades in a later phase.

## Known limits
- E2E uses a mock API; nothing here has been tested against the real server, real BetterAuth/MongoDB, HTTPS cookies or CORS.
- `/login` and `/register` are placeholders (Phase 5), so the guard's redirect lands on a "Not built yet" page.
- `framer-motion` and `recharts` are installed but unused until later phases.
- The server's copy of the checklist is one step behind (see `docs/DECISIONS-LOG.md` C-14).
- Roadmap phases 5 and 6 (public pages/auth forms/dashboards) must exist before the payment-integration phase you described can be built.

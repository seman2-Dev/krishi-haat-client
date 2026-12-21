# Handoff - krishihaat-client, Phase 5

**State:** roadmap Phase 5 (public pages, auth forms, batch browsing) complete locally. Phase 6 (dashboards) and the payment/checkout work are **not started**. Waiting for your explicit approval.

## You need to do
1. Push this repo to **your own** GitHub (`git remote add origin <url> && git push -u origin main`). I never connect to GitHub.
2. **Decide on server finding F-1** (`docs/SERVER-FINDINGS.md`): the compiled server cannot start under plain Node because of a Mongoose import. A deploy would crash on boot. I did not touch the server; tell me if I may fix it (5 model files + a CI boot check).
3. Send me the server CI results and the Vercel POC results when you have them (MongoDB-dependent rows stay 🟡 until then).
4. Create `.env.local` from `.env.example` (no secrets). For Vercel set `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_APP_URL`, `API_ORIGIN` **before the first build**. The server's `CORS_ORIGINS` must contain the client origin. Do not set `ENABLE_STYLEGUIDE` in production.
5. Google login needs real credentials configured on the **server** host (never in this repo or chat) before it can be tested.
6. Replace the footer placeholder contact details before submission.

## Verify yourself
`npm ci && npm run verify && npm run test:e2e
KRISHIHAAT_SERVER_DIR=../krishihaat-server npm run test:e2e:real   # real server code, in-memory storage`

## npm audit
Investigated in `docs/SECURITY-AUDIT.md`. Next's nested postcss (4 advisories + the "next" moderate) is cleared by a non-breaking `overrides` entry. One high finding (zod, disputed CVE-2023-54404) remains by decision: no fixed release exists for the unbounded case, the exposure is a visitor's own tab, and arrays are bounded.

## Known limits
- Tier-2 e2e uses a mock API. Tier-3 e2e uses the real server code but **in-memory storage**; nothing was tested against MongoDB/Atlas, BetterAuth's Mongo adapter, Google, HTTPS cookies or a deployed CORS setup.
- Ordering/payment are not implemented; the pre-order button is disabled by design.
- `recharts` is installed but unused until the admin chart (Phase 6).
- The server's copy of the checklist is one step behind (see `docs/DECISIONS-LOG.md` C-14).
- The payment-integration phase needs Phase 6 (buyer dashboard: orders, payments) first.

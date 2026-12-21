# KrishiHaat Client

Next.js front end of **KrishiHaat: Farm-to-Home Harvest Pre-Order Platform** (Assignment-10_CAT_0008).
This repository is **completely independent** of `krishihaat-server` (own `package.json`, dependencies, config and deployment). The two talk only over the documented REST API.

**Current status: roadmap Phase 5 of 12 (public pages, authentication forms, batch browsing) - complete locally.** Phase 6+ (the three dashboards, payment/checkout pages, AI assistant) is **not built**. **There is no payment or order-submission functionality**: the batch page shows a validated order form and a display-only estimate, and its Pre-order button is disabled with an explanation.

## What exists
- **Phase 4 foundation:** Next.js 15 (App Router), React 19, strict TypeScript, Tailwind 4 tokens, Radix primitives, Sonner, typed `apiFetch`, in-memory token manager, `AuthProvider`/`AuthGuard`, optimistic `middleware.ts`, Navbar, Footer, dashboard shell, custom 404/loading/error, contrast script.
- **Phase 5 public site:** home (Framer Motion hero, 6 latest in-stock batches, 4-step How it works, category section), `/batches` (search, category, district, sort, pagination, all in the URL), `/batches/[id]` (all fields, availability bar, farmer summary, role-aware pre-order panel), `/about`.
- **Phase 5 authentication:** `/register` (buyer or farmer, 64-district select, farm name for farmers, password rules, Google button) and `/login` (safe `next` handling) through the **existing BetterAuth endpoints**; logout from the navbar; logged-in users are redirected away from both pages.
- **Pre-order panel (display only):** read-only name/email, phone, delivery district, address, quantity with the server's rules mirrored; estimate in integer paisa. The client never sends a price, total or payment status.

## Routes
| Route | State |
|---|---|
| `/`, `/about`, `/batches`, `/batches/[id]`, `/login`, `/register` | built (Phase 5) |
| `/ai-assistant` | placeholder until Phase 8 |
| `/dashboard`, `/dashboard/{user,operator,admin}` | guarded shells with placeholder content (Phase 6); sidebar items for unbuilt pages are disabled with "Soon" |
| `/styleguide` | design-system showcase, **404 unless `ENABLE_STYLEGUIDE=true`** |
| anything else | custom 404 |

## Setup
Requires Node >= 20.
```bash
npm ci
cp .env.example .env.local      # then edit; .env.local is git-ignored
npm run dev                     # http://localhost:3000
```
| Variable | Where it is used | Notes |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | browser -> server REST calls | **public**; the server's CORS allow-list must contain this client's origin |
| `NEXT_PUBLIC_APP_URL` | BetterAuth client fallback | public |
| `API_ORIGIN` | `next.config.ts` rewrite `/api/auth/*` -> server | server-side, read **at build time** |
| `ENABLE_STYLEGUIDE` | gates `/styleguide` | optional |

**There are no secrets in this app.** Everything `NEXT_PUBLIC_*` ships to the browser. SSLCommerz, Gemini, ImgBB and database credentials belong to `krishihaat-server` only. `npm run check:bundle` fails if the built bundle contains any.

## Scripts
`dev`, `build`, `start`, `typecheck`, `lint`, `test` (Vitest, mocked), `test:e2e` (Playwright vs a **mock API**), `test:e2e:real` (Playwright vs the **real server code on in-memory storage**; needs `KRISHIHAAT_SERVER_DIR`), `check:contrast`, `check:bundle`, `scan:secrets`, `verify`.

## How auth works here (details: `docs/DECISIONS-LOG.md`)
1. `/api/auth/*` is proxied by Next to the server, so the BetterAuth session cookie is first-party.
2. The browser fetches a short-lived JWT from `GET /api/auth/token`, keeps it **in memory only** (never localStorage) and sends it as `Authorization: Bearer` to the server API.
3. The role comes from `GET /api/users/me`, never from the token. The server re-checks everything on every request; client guards are UX only.
4. `AuthGuard` never redirects while loading, redirects to `/login?next=...` only after a definitive "no session", shows an error with Retry on network/server failure, and sends a wrong-role user to their own dashboard.

## Placeholders to replace before submission
- Footer contact email / phone / address (`src/lib/constants/nav.ts` -> `CONTACT`) are **placeholders**; the assignment gives none.
- Footer social links point to the generic `https://x.com/` and `https://facebook.com/`.

## Evidence levels
See `docs/TESTING.md`. Three tiers are kept apart: mocked unit/component tests, mock-API e2e, and e2e against the **real server code with in-memory storage** (never MongoDB). **Not verified:** MongoDB/Atlas, BetterAuth on the Mongo adapter, Google login, SSLCommerz, Vercel, HTTPS cookies/CORS in production. The compiled server currently cannot start under plain Node (`docs/SERVER-FINDINGS.md` F-1).

## Documentation
`docs/REQUIREMENTS-CHECKLIST.md` (200 rows, canonical for client rows), `docs/DECISIONS-LOG.md`, `docs/DESIGN-SYSTEM.md`, `docs/TESTING.md`, `docs/SECURITY-AUDIT.md` (npm audit), `docs/SERVER-FINDINGS.md`, `HANDOFF.md`. API contract and architecture live in `krishihaat-server/docs/`.

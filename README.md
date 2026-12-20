# KrishiHaat Client

Next.js front end of **KrishiHaat: Farm-to-Home Harvest Pre-Order Platform** (Assignment-10_CAT_0008).
This repository is **completely independent** of `krishihaat-server` (own `package.json`, dependencies, config and deployment). The two talk only over the documented REST API.

**Current status: roadmap Phase 4 of 12 (frontend foundation and design system) - complete locally.** Phases 5+ (public pages, auth forms, buyer/operator/admin dashboards, payment pages, AI assistant, etc.) are **not built**. Pages for them are honest placeholders (see below). No payment, ordering or catalogue UI exists yet.

## What Phase 4 contains
- Next.js 15 (App Router), React 19, TypeScript (strict), Tailwind CSS 4, Radix UI primitives, Sonner, Lucide, React Hook Form + Zod (installed, used from Phase 5), Framer Motion and Recharts (installed, not yet used).
- **Design system** (`src/app/globals.css`, `docs/DESIGN-SYSTEM.md`): forest-green / cream / orange palette, Fraunces + Source Sans 3 (self-hosted), radii, shadows, one status-badge map, scripted WCAG AA contrast check.
- **Components**: Button, Card, Badge, Skeleton, Toaster, StatusBadge, EmptyState, ErrorState, ConfirmDialog, Navbar (sticky, active route, hamburger, role dropdown), Footer (with the new X logo), PublicShell, DashboardShell (collapsible sidebar, top bar, mobile drawer).
- **Auth plumbing**: typed `apiFetch` (Bearer JWT, one refresh on 401, zod response validation, error-envelope mapping), in-memory token manager, BetterAuth client, `AuthProvider`/`useAuth`, `AuthGuard`, optimistic `middleware.ts`, open-redirect-safe `next` handling.
- **System pages**: custom 404 (farm illustration + Back to Home), `loading.tsx`, `error.tsx`, gated `/styleguide`.

## Routes
| Route | State |
|---|---|
| `/` | minimal honest landing stub (full landing = later phase) |
| `/batches`, `/ai-assistant`, `/about`, `/login`, `/register` | **placeholder** ("Not built yet") so nav links and guard redirects never 404 |
| `/dashboard` | role redirector (needs a session) |
| `/dashboard/user`, `/operator`, `/admin` | guarded shells with placeholder content; sidebar items for unbuilt pages are disabled with a "Soon" marker |
| `/styleguide` | design-system showcase, **404 unless `ENABLE_STYLEGUIDE=true`** at runtime |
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
`dev`, `build`, `start`, `typecheck`, `lint`, `test` (Vitest), `test:e2e` (Playwright; builds and starts the app plus a mock API), `check:contrast`, `check:bundle`, `scan:secrets`, `verify` (typecheck + lint + tests + contrast + build + bundle check).

## How auth works here (details: `docs/DECISIONS-LOG.md`)
1. `/api/auth/*` is proxied by Next to the server, so the BetterAuth session cookie is first-party.
2. The browser fetches a short-lived JWT from `GET /api/auth/token`, keeps it **in memory only** (never localStorage) and sends it as `Authorization: Bearer` to the server API.
3. The role comes from `GET /api/users/me`, never from the token. The server re-checks everything on every request; client guards are UX only.
4. `AuthGuard` never redirects while loading, redirects to `/login?next=...` only after a definitive "no session", shows an error with Retry on network/server failure, and sends a wrong-role user to their own dashboard.

## Placeholders to replace before submission
- Footer contact email / phone / address (`src/lib/constants/nav.ts` -> `CONTACT`) are **placeholders**; the assignment gives none.
- Footer social links point to the generic `https://x.com/` and `https://facebook.com/`.

## Evidence levels
See `docs/TESTING.md`. Short version: unit/component tests, lint, typecheck, build, contrast, bundle and secret scans are **LOCAL-VERIFIED**. Playwright runs against a **mock API** (`e2e/mock-api.mjs`) and proves client behaviour only - it is **not** verification of the real server, BetterAuth on MongoDB, deployment, CORS or cookies over HTTPS.

## Documentation
`docs/REQUIREMENTS-CHECKLIST.md` (200 rows, canonical for client rows), `docs/DECISIONS-LOG.md`, `docs/DESIGN-SYSTEM.md`, `docs/TESTING.md`, `HANDOFF.md`. API contract and architecture live in `krishihaat-server/docs/`.

# Testing and evidence levels (client)

| Level | Meaning |
|---|---|
| LOCAL-VERIFIED | ran here, real code, no network services |
| LOCAL-RUNTIME (stand-in) | real browser + production build, but against a MOCK API (`e2e/mock-api.mjs`) |
| EXTERNALLY-VERIFIED | ran against the real server / deployment / CI and the output was shown |
| WRITTEN, UNVERIFIED | exists but has not run with its real dependency |

## Three tiers of tests (never mixed up)
| Tier | Where | What it proves | What it does NOT prove |
|---|---|---|---|
| 1. MOCKED unit/component | `tests/**` (Vitest + Testing Library, jsdom) | UI logic, validation, state handling with mocked modules (`authClient`, data layer, router) | any real server behaviour |
| 2. MOCK-API e2e | `e2e/mock/**` + `e2e/mock-api.mjs` | production build in real Chromium at 375/768/1280, UI states (loading, empty, error, sold-out), equal card heights, grid columns | real server behaviour; the mock is hand-written |
| 3. REAL-SERVER-CODE e2e | `e2e/real/**` + `e2e/real/real-server.harness.ts` | the client against krishihaat-server's **actual routes, validation, BetterAuth (cookies, JWT, bearer), CORS and batch/crop services**, with seed data created through the real HTTP API | **MongoDB / Mongoose mapping / Atlas, Google OAuth, SSLCommerz, HTTPS, deployment**: storage is BetterAuth's in-memory adapter and the server test suite's in-memory repositories. Evidence level: **LOCAL-RUNTIME (stand-in)** |

Tier 3 needs a server checkout: `KRISHIHAAT_SERVER_DIR=../krishihaat-server npm run test:e2e:real` (server must have had `npm ci`). It runs the server through the server's own Vitest because the compiled server cannot start under plain Node (see `docs/SERVER-FINDINGS.md` F-1).

## Results at Phase 5 (workspace, 2026-12-21)
| Check | Result | Level |
|---|---|---|
| `npm run typecheck`, `npm run lint` | pass | LOCAL-VERIFIED |
| `npm test` | 18 files, 167 tests pass | MOCKED (tier 1) |
| `npm run check:contrast` | 29/29 pairs pass WCAG AA | LOCAL-VERIFIED |
| `npm run build` | pass (public routes incl. dynamic `/batches/[id]`, middleware) | LOCAL-VERIFIED |
| `npm run check:bundle`, `npm run scan:secrets` | clean | LOCAL-VERIFIED |
| `npm run test:e2e` | 55 tests pass | MOCK-API (tier 2) |
| `npm run test:e2e:real` | 17 tests pass | LOCAL-RUNTIME stand-in (tier 3) |

## Tier 3 coverage
register buyer -> auto sign-in -> dashboard -> **reload stays signed in** -> logout -> protected route redirects - farmer registration with farm name - duplicate email message - wrong password message then login with `next` - unsafe `next` ignored - logged-in user opening /login or /register redirected - home shows 6 batches - listing 9 per page / page 2 / reload-safe URL - search + category + sort combined against the real query builder - no-match empty state and junk URL params - stale out-of-range page - details page - buyer quantity limits from the real batch - **logged-out Pre-order Now -> login -> back on the batch** - dispatched batch resolves with "no longer open" - unknown and malformed ids show Not Found - role-aware panel (buyer / farmer).

## Tier 1 additions in Phase 5
batch query parsing/URL round-trip/page window - estimate (integer paisa, min/max, total limits) - Dhaka date formatting - register/login schemas - batch response schemas incl. the 50-item bound - Login/Register forms (validation, exact request body, no `isVerified`, error mapping, duplicate-submit guard, safe `next`, Google button) - BatchBrowser (loading, empty, error+retry, URL updates, debounced search, pagination, stale page) - BatchDetails/OrderPanel per role and per block reason - middleware host handling.

## Phase 4 results (unchanged baseline)
70 unit/component tests, 26 mock-API Playwright tests, 29/29 contrast pairs.

## NOT verified (and why)
- MongoDB / Atlas paths, BetterAuth on the real Mongo adapter, Google login, SSLCommerz, Vercel deployment, HTTPS cookies, production CORS: nothing here exercised them.
- The compiled server does not start under plain Node (F-1): unfixed.
- Real CI results and the Vercel POC: still waiting for you.
- Animations (Framer Motion) and subjective design quality: reviewed from screenshots only.
- A manual screen-reader audit has not been done.

## Commands
```
npm ci && npm run verify                              # typecheck, lint, unit tests, contrast, build, bundle check
npm run test:e2e                                      # tier 2 (builds the app and starts the mock API itself)
KRISHIHAAT_SERVER_DIR=../krishihaat-server npm run test:e2e:real   # tier 3
npm run scan:secrets
```

# Testing and evidence levels (client)

| Level | Meaning |
|---|---|
| LOCAL-VERIFIED | ran here, real code, no network services |
| LOCAL-RUNTIME (stand-in) | real browser + production build, but against a MOCK API (`e2e/mock-api.mjs`) |
| EXTERNALLY-VERIFIED | ran against the real server / deployment / CI and the output was shown |
| WRITTEN, UNVERIFIED | exists but has not run with its real dependency |

## Results at Phase 4 (workspace, 2026-12-20)
| Check | Result | Level |
|---|---|---|
| `npm run typecheck` | pass | LOCAL-VERIFIED |
| `npm run lint` (incl. `no-alert`) | pass | LOCAL-VERIFIED |
| `npm test` (Vitest + Testing Library) | 11 files, 70 tests pass | LOCAL-VERIFIED |
| `npm run check:contrast` | 29/29 pairs pass WCAG AA | LOCAL-VERIFIED |
| `npm run build` | pass (13 routes + middleware) | LOCAL-VERIFIED |
| `npm run check:bundle` | clean (40 built files) | LOCAL-VERIFIED |
| `npm run scan:secrets` | tree + history clean | LOCAL-VERIFIED (heuristic) |
| `npm run test:e2e` (Playwright, Chromium) | 26 tests pass on `next build` + `next start` | LOCAL-RUNTIME (stand-in) |

## What the unit/component tests cover
token manager (cache, 30 s skew, single-flight, clear, uncached opaque tokens) - `safeNext` open-redirect cases - auth state machine - `apiFetch` (Bearer, one refresh on 401, no loop, error envelope, network, zod mismatch, no raw-body leakage) - middleware - AuthGuard (no redirect while loading, anonymous redirect with `next`, allowed role, wrong role to own dashboard, error state with Retry, no redirect) - Navbar (logged out / loading / per-role dropdown / active route / hamburger) - Footer - DashboardShell - Button/StatusBadge/EmptyState/ErrorState/ConfirmDialog - contrast helper.

## What E2E covers (mock API only)
home/404/logged-out nav - middleware redirect with no cookie - **reload on a private route stays put** - stale cookie redirects to login - server failure shows Retry, no redirect - wrong role to own dashboard - `/dashboard` role redirect - logout - 375/768/1280: no horizontal overflow, nav vs hamburger, sidebar vs drawer - styleguide + dialog.

## NOT verified (and why)
- Real `krishihaat-server` + BetterAuth on MongoDB, real cookies over HTTPS, CORS, token refresh against the real `/api/auth/token`: needs deployed or locally running server with a database.
- Vercel deployment of the client (user action).
- Manual screen-reader audit.
- Any payment, order or catalogue UI: not built in this phase.

## Commands
```
npm ci && npm run verify            # typecheck, lint, unit tests, contrast, build, bundle check
npm run test:e2e                    # builds the app and starts the mock API itself
npm run scan:secrets
```

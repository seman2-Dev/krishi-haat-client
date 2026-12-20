# Client decisions (Phase 4)

Server-side decisions D-1 to D-33 live in `krishihaat-server/docs/DECISIONS-LOG.md`. Client numbering starts at C-1.

| ID | Decision | Why |
|---|---|---|
| C-1 | Next.js **15.5** (not 16) | 16 renames `middleware` to `proxy`; the approved architecture uses `middleware.ts`. |
| C-2 | Tailwind 4 CSS-first `@theme` tokens | single source of truth that the contrast script can parse. |
| C-3 | Fonts self-hosted with fontsource, not `next/font/google` | the build workspace cannot reach Google Fonts; also avoids a runtime third party. |
| C-4 | shadcn-style components hand-written (Radix + cva + tailwind-merge) | the shadcn CLI registry is unreachable here; same structure, no behaviour lost. |
| C-5 | JWT held **in memory only**, refreshed from `/api/auth/token` 30 s before expiry; never in localStorage | assignment/security rule: no auth secrets in localStorage. |
| C-6 | Role from `/api/users/me`, never from the JWT | the server reads role from the DB per request; avoids stale-role UI. |
| C-7 | `AuthGuard` states: loading never redirects; error shows Retry; wrong role goes to own dashboard | R-12 and L-15. Wrong-role = redirect (not a Forbidden page) so users are never stranded. |
| C-8 | `middleware.ts` is optimistic (cookie presence) only | cookie presence proves nothing; real enforcement is the server + guard. |
| C-9 | Placeholder pages for routes owned by later phases; dashboard nav items disabled with "Soon" | nav links and guard redirects must not 404, and nothing may pretend to work. |
| C-10 | `/styleguide` gated by runtime env flag | QA page must not ship enabled. |
| C-11 | `next-env.d.ts` is committed | a fresh checkout must typecheck before the first `next build`. |
| C-12 | `scripts/check-bundle.mjs` checks values/gateway names, not the bare name `BETTER_AUTH_SECRET` | that string appears inside the better-auth library's env accessor with no value (verified). |
| C-13 | Footer contact details are placeholders | the assignment provides none; flagged in README. |
| C-14 | Checklist: client repo holds the canonical updated copy; the server repo copy is refreshed in the next server delivery | avoids modifying the approved Phase 5 server checkpoint for a docs-only change. |

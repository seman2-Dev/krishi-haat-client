# npm audit investigation (client, 2026-12-21)

`npm audit` at the start of Phase 5 reported **3 findings** (1 moderate, 2 high). Advisory details below were read from OSV/GitHub advisory pages; where a page was not reachable I say so.

| # | Package (how it is present) | Severity | Advisories | Status after Phase 5 |
|---|---|---|---|---|
| 1 | `postcss` 8.4.31, nested inside `next@15.5.31` (transitive) | high | GHSA-qx2v-qp2m-jg93 / CVE-2026-41305 (XSS via unescaped `</style>` in stringify output); GHSA-6g55-p6wh-862q / CVE-2026-45623 (CVSS 3.1 7.5, arbitrary file read via `sourceMappingURL`, fixed 8.5.12); GHSA-r28c-9q8g-f849 / CVE-2026-73646 (CVSS 3.1 7.5, fixed 8.5.18); GHSA-fxqj-rqcc-2cmp / CVE-2026-69153 (CVSS 4.0 6.3, incomplete fix, fixed 8.5.23) | **Cleared** by an npm `overrides` entry (see below) |
| 2 | `next` 15.5.31 (direct) | moderate | only "via postcss" (finding 1) | **Cleared** with finding 1 |
| 3 | `zod` 3.25.76 (direct) | high | GHSA-mrhx-c7xc-m3w5 / CVE-2023-54404, CVSS 4.0 8.2, record marked **disputed** | **Open, accepted, mitigated** |

## 1-2. postcss in Next
- **Exploit preconditions (all four advisories):** an attacker must be able to supply CSS to PostCSS, and the application must return or expose the generated source map (online CSS playgrounds, minify/lint services). The StyleSheet-stringify XSS needs untrusted CSS rendered into a page.
- **Practical impact here: none identified.** Next runs PostCSS only at **build time** on this repo's own CSS (Tailwind, `globals.css`). No user-supplied CSS is processed at runtime, no source map is served, and the runtime server never loads PostCSS for requests.
- **Why Next's own fix is not used:** the audit's suggested fix is `next@16.5.3`, a **major** upgrade. Next 16 renames `middleware` to `proxy`, which contradicts the approved architecture (C-1). No 15.x release contains a newer PostCSS (checked: the latest 15.5.x still pins `postcss@8.4.31`).
- **Action taken (non-breaking):** `package.json` -> `"overrides": { "next": { "postcss": "8.5.35" } }`, the same version Tailwind already uses at top level. Lockfile regenerated, `npm ls postcss` now shows only 8.5.35, and the full gate (typecheck, lint, 167 unit/component tests, `next build`, 55 mock-API and 17 real-server-code Playwright tests, bundle check) passes with it.
- **Residual risk:** Next 15 is tested upstream with 8.4.x; I verified only this app's build and runtime paths. If a future Next 15 patch ships a newer PostCSS, remove the override.

## 3. zod
- **What it is:** unbounded `z.array()`/`z.set()`/`z.map()` validation records one issue object per failing element with no cap, so a very large malicious input can exhaust memory. The advisory page states **no released version fixes the unbounded default case**; 4.6.6 only adds size checks for containers that declare `.max()`, `.length()` or `.size()`. Per the same page, affected versions include **3.x and 4.0.x through 4.6.7**, so `npm audit fix --force` (zod 4.6.7) would be a breaking major migration that does **not** remove the exposure.
- **Practical impact here:** zod runs in the visitor's own browser, validating (a) form input the visitor types and (b) JSON from our own API. The worst case is that one tab runs out of memory. There is no server process to crash. The server (a separate repo) has its own zod usage and its own exposure, which this client change does not touch.
- **Mitigation applied:** every array in a server response schema is bounded (`batches` `.max(50)`, matching the server's maximum page size, with a unit test). Form schemas contain no arrays.
- **Decision:** do not migrate to zod 4 now. Revisit if the upstream dispute is resolved or a fix for unbounded containers ships. `npm audit` will keep reporting this one high finding.

## Not assessed
Dev-only tooling (Vitest, Playwright, ESLint) was not separately analysed; `npm audit --omit=dev` also reports only the zod finding.

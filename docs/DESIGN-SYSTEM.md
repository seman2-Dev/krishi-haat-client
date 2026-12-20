# Design system (Phase 4)

Single source: `src/app/globals.css` (`@theme` tokens). Gated showcase: `/styleguide` (`ENABLE_STYLEGUIDE=true`). No stock photos yet (decision: Phase 0 tokens, placeholder illustrations).

**Palette**: forest 50-900 (primary), cream 50-300 (surfaces), olive, orange (accent/CTA), ink + ink-muted (text), tonal red/amber/blue for status.
**Type**: Fraunces Variable (display/headings), Source Sans 3 Variable (UI/body), both self-hosted via fontsource. Scale: display / h1 / h2 / h3 / body.
**Shape**: radii sm/md/lg, `shadow-card`, `shadow-pop`. `container-page` utility for page width.
**Motion**: reduced-motion media query neutralises animation.

## Components
| Component | Notes |
|---|---|
| `Button` | variants primary/accent/secondary/outline/ghost/destructive/link; sizes sm/md/lg/icon; `loading` => spinner, `aria-busy`, disabled (duplicate-submit guard); default `type="button"` |
| `Card*`, `Badge`, `Skeleton` | shadcn-style, hand-written (shadcn CLI registry unreachable) |
| `StatusBadge` | one map for batch/order/payment/transaction/role/verification; `pending` order = "Awaiting payment"; unknown values render neutral |
| `EmptyState`, `ErrorState` | `role=status` / `role=alert`; ErrorState offers Try again |
| `ConfirmDialog` | Radix AlertDialog; blocks dismiss and double-confirm while `loading` |
| `Toaster` | Sonner; browser alerts are banned by lint (`no-alert`) |
| `Navbar`, `Footer`, `PublicShell`, `DashboardShell` | see README |

## Accessibility
`npm run check:contrast` parses the tokens and checks 29 text/UI pairs against WCAG AA (4.5:1 text, 3:1 UI). All pass. Skip link, landmarks, `aria-current`, `aria-expanded`, focus ring token, 44px-high controls. A full manual screen-reader audit has **not** been done.

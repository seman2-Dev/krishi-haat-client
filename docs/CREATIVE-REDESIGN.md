# KrishiHaat visual direction — Field Ledger

## Concept

KrishiHaat should feel like a living harvest journal with a practical market inside it. The interface pairs magazine-like crop stories and real farm photography with a clear, reliable marketplace for finding and managing batches. It borrows visual principles from the provided references—editorial mastheads, large photographic features, generous type, visible market filters and image-led product cards—without reproducing any one site.

The current homepage is the representative preview: the field-journal masthead, Bangladesh orchard hero, harvest collection photography, batch card and market filter demonstrate the direction together.

## Palette

| Role | Token / value | Use |
|---|---|---|
| Field ink | `ink` · `#19291f` | Main text, deep contrast |
| Forest | `forest-700` · `#1b5530` | Primary actions and links |
| Night grove | `forest-900` · `#0e3019` | Masthead, hero and dashboard rail |
| Paper | `cream-50` · `#fbf8ef` | Page canvas |
| Grain | `cream-100` · `#f8f2e4` | Quiet panels and filters |
| Citrus leaf | `citrus-300` · `#d5e66a` | Small highlight, focus accent and editorial marks |
| Clay | `orange-700` · `#a8480a` | Restrained warm action accent |
| Meadow | `olive-100` · `#e8ebd3` | Secondary surfaces and selected states |
| Divider | `line` · `#d8cfb8` | Hairlines and table rules |

The existing status palette remains separate from decorative accents. Text and semantic pairs are checked by the project’s contrast script.

## Type and layout

- Display: Fraunces Variable, used for large editorial headlines and crop names.
- Interface: Source Sans 3 Variable, used for navigation, controls and body copy.
- Data: system monospace for small IDs, counts and tabular metadata where useful.
- Layout: a shared 76rem reading and market width, responsive columns, and consistent 1rem/1.5rem/2rem page gutters.
- Rhythm: short uppercase labels introduce sections; a display title carries the story; quiet supporting copy follows; thin rules separate market data.

## Components and imagery

- Public chrome uses a compact field-journal ribbon above the functional navigation.
- Produce cards use local, optimized Unsplash imagery with credit recorded in `docs/IMAGE-CREDITS.md`; operator-provided batch images keep their current runtime source and fallback.
- Search, filters and forms remain easy to scan and operate. Their control names, URL state and submit behavior are preserved.
- Surfaces vary by purpose: editorial photo frames, quiet paper panels, market tables and dashboard data cards. Large rounded pills are reserved for actions and tags rather than every container.
- Buyer, operator and admin pages share the same typography, surfaces, data tables, status colors and spacing rules through existing shared components.

## Motion

- Framer Motion handles entrance, in-view reveal and restrained hover motion.
- Timing uses a short response for controls (160–200ms), a medium reveal (320–450ms), and a slower image reveal (up to 600ms), with a soft ease-out.
- No continuous decorative motion. Route changes and reveals respect reduced-motion preferences. Motion does not change layout dimensions.

## Scope and constraints

The redesign changes presentation only. Routes, server calls, auth state, role checks, form schemas, query parameters, pagination and order/payment rules remain owned by the existing implementation. No new marketplace feature is introduced.

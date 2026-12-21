# Findings about krishihaat-server discovered while building the client (Phase 5)

The server repo was **not modified** (the approved Phase 5 checkpoint is untouched). Each item needs your decision before any server change.

## F-1 (important): the compiled server cannot start under plain Node
`node dist/server.js` (the `npm start` script) fails at import time:
```
Named export 'models' not found. The requested module 'mongoose' is a CommonJS module...
```
Reproduced on Node 22.23 with the server's own `dist/` build (commit dd4a8a5): `import('./dist/modules/user/user.model.js')` throws. Affected files (all `import { Schema, model, models, ... } from 'mongoose'`): `src/modules/{user,order,crop,payment,batch}/*.model.ts`.
- Why nothing caught it: unit tests run under Vitest/tsx, whose module runners fix up CommonJS interop; CI only runs `build`, never `start`.
- Consequence: **a deployed server (Vercel POC, Railway, etc.) would crash on boot** until this is fixed. This is independent of the Vercel POC questions.
- Suggested fix (tiny): `import mongoose from 'mongoose'; const { Schema, model, models } = mongoose;` in those five model files, plus a CI step that boots `node dist/server.js` against the CI MongoDB and curls `/api/health`.
- Workaround used for client testing only: the real-server harness runs the server through the server's own Vitest (`e2e/real/vitest.harness.config.mts`). This does not hide the defect; it is why this finding exists.
**Status: UNFIXED, awaiting your approval.**

## F-2: contract vs implementation, response formats
- `harvestDate`, `orderClosesAt`, `createdAt` in batch responses are **ISO instants** (harvest day = midnight Asia/Dhaka, e.g. `2027-01-09T18:00:00.000Z` for 10 Jan), not `YYYY-MM-DD` as a reader of the request contract might assume. The client formats them in `Asia/Dhaka` (unit-tested). The contract text should say so.
- `batch.image` is `https` only for operator-created batches; the client still falls back to an illustration if an image fails to load.

## F-3: Google sign-in is conditional
The server enables the Google provider only when `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` are set. Google-created accounts have no `phone`/`district`; the client's pre-order form therefore starts those fields empty and the profile page (Phase 6) will need to collect them.

## F-4 (client-side, fixed): host-safe middleware redirect
Found by the real-server run: the client middleware built its login redirect from `req.url`, whose host can differ from the one the browser used, dropping the session cookie. It now uses `x-forwarded-host`/`Host` (validated) with a `req.url` fallback. Unit tests added.

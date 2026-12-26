# KrishiHaat

KrishiHaat is a farm-to-home harvest pre-order platform for Assignment-10 CAT_0008. Buyers can discover seasonal harvest batches, reserve produce, pay through the server's Stripe Checkout flow, and track their orders. Verified operators manage harvests and orders; admins manage crops, users, and platform activity.

## Project status

- The client and API are separate repositories. The server's `docs/API-CONTRACT.md` is the canonical REST contract.
- The application has not been deployed. Add the production client URL here after deployment and verification.
- No administrator credentials are stored in this repository. Provision an admin using the server's documented `bootstrap-admin` command and keep credentials in the deployment environment.
- External integrations (production database, Stripe, Google sign-in, Gemini, and image hosting) require configuration and have not been validated against production services.

## Features

- Seasonal harvest browsing with search, category and district filters, sorting, pagination, and batch details.
- Buyer and operator registration, sign-in, profile management, role-based dashboards, and order tracking.
- Operator batch management and buyer/order views; admin crop, operator verification, user, and batch views.
- Pre-order checkout and payment outcome screens backed by server order status.
- Gemini-powered Harvest Desk for general questions and signed-in buyer assistance.
- Responsive layouts, accessible form feedback, loading and empty states.

## Stack

- `next` 16, `react` / `react-dom` 19, and `typescript`
- `tailwindcss` 4 and `@tailwindcss/turbopack`
- `eslint` 10 and `eslint-config-next`

## Local setup

Run these commands from `krishihaat-client/`:

```bash
npm ci
cp .env.example .env.local
npm run dev
```

The client runs at [http://localhost:3000](http://localhost:3000). Start the server separately as documented in `../krishihaat-server/README.md`.

Configure `.env.local` as needed:

```dotenv
NEXT_PUBLIC_API_URL=http://localhost:5000
API_REWRITE_TARGET=http://localhost:5000
```

`NEXT_PUBLIC_API_URL` is public browser configuration, not a secret. Set both variables to the server's origin in deployment; do not include a trailing `/api`. `API_REWRITE_TARGET` routes `/api/auth/*` through the client origin so BetterAuth cookies remain first-party. Keep database, authentication, payment, AI, and image-host credentials only in the server environment. Never commit `.env.local`.

## Commands

```bash
npm run dev       # Start the development server
npm run lint      # Run ESLint
npx tsc --noEmit  # Type-check
npm run build     # Create a production build
npm start         # Serve the production build
```

See `../krishihaat-server/docs/TESTING.md` for the project evidence tiers and limitations. A successful build does not verify production services.

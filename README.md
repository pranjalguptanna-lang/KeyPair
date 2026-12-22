# KeyPair — PG, Co-Living & Flatmate Finder

Full-stack MERN platform for finding verified PGs, co-living spaces, and lifestyle-matched flatmates with privacy-first Request-to-Connect messaging.

## Stack
- **Server (`server/`)**: Node.js (ESM), Express, Mongoose, Zod, Helmet, CORS, `cookie-parser`, `express-rate-limit`
- **Client (`client/`)**: React 18, Vite 6, Tailwind CSS v4, React Router 7, Axios, Lucide React

## Quick Start

### 1. Environment Files
Copy/configure both `.env` files (already git-ignored):
- `server/.env`:
  - `MONGO_URI` — MongoDB Atlas connection string
  - `CLIENT_ORIGIN` — allowed frontend URL(s), comma-separated (default `http://localhost:5173`)
  - `PORT` — API port (default `5050`)
  - `JWT_SECRET`, `COOKIE_SECRET` — generate with `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`
  - `BREVO_API_KEY`, `BREVO_SENDER_EMAIL`, `BREVO_SENDER_NAME` — for your manual Brevo email OTP flow
- `client/.env`:
  - `VITE_API_BASE_URL=http://localhost:5050/api`

### 2. Run Locally
```bash
npm run dev:server   # Starts Express API on http://localhost:5050
npm run dev:client   # Starts Vite app on http://localhost:5173
```

### 3. Seed Realistic Demo Data (optional)
```bash
npm run seed         # Idempotently seeds Bengaluru listings, requests, connections & 1 flagged report
npm run seed:reset   # Clears previous @demo.keypair.local data and re-seeds
```

### 4. Plugging In Your Manual Auth & Brevo Email OTP Module
This codebase keeps `server/src/config/db.js`, `.env`, and your auth/OTP implementation cleanly decoupled. Wire your auth module before `createApp()` handles requests:

```js
import { registerAuthResolver, registerAuthHandlers } from './modules/auth/index.js';

registerAuthResolver(async (req) => {
  // Verify JWT cookie/header and return { id, _id, email, name, role, isEmailVerified } or null
});

registerAuthHandlers({
  register: async (req, res) => { /* hash password, create user, send Brevo OTP */ },
  login: async (req, res) => { /* verify password, set HttpOnly cookie */ },
  verifyEmailOtp: async (req, res) => { /* validate OTP, mark isEmailVerified: true */ },
  resendEmailOtp: async (req, res) => { /* resend OTP via Brevo */ },
});
```

## Key API Routes
| Area | Endpoints |
| --- | --- |
| Health | `GET /api/health` |
| Auth Hooks | `GET /api/auth/status`, `POST /register`, `POST /login`, `POST /logout`, `GET /me`, `POST /verify-email-otp`, `POST /resend-email-otp` |
| Listings & Geo | `GET /api/listings` (multi-filter + `$near` radius search), `GET /mine`, `GET /:id`, `POST /`, `PATCH /:id`, `DELETE /:id` |
| Flatmate Requests | `GET /api/flatmate-requests` (budget overlap + `$near` radius), `GET /mine`, `GET /:id`, `POST /`, `PATCH /:id`, `DELETE /:id` |
| Compatibility | `GET /api/compatibility/:targetType/:targetId` (weighted 0–100% score & breakdown) |
| Connections | `GET /api/connections?box=inbox|sent|all`, `GET /:id`, `POST /`, `PATCH /:id/respond` |
| Moderation | `POST /api/reports/listings/:id`, `GET /api/admin/reports`, `GET /api/admin/flagged-listings`, `PATCH /api/admin/reports/:id/resolve` |

## Security & Privacy Highlights
- **Phone masking**: phone numbers and emails are excluded by default (`select: false` + `toJSON` strip) and masked (`+91 ••••••••10`) in Connection responses until `status === 'ACCEPTED'`.
- **Auto-moderation**: reporting a listing increments `reportCount` (duplicate reports blocked per user); reaching `3` reports automatically sets status to `FLAGGED` for Admin review.
- **Role & verification guards**: `authMiddleware`, `requireVerifiedEmail`, and `requireRole('ADMIN')` protect writes and moderation routes.
- **Production tip**: restrict MongoDB Atlas Network Access away from `0.0.0.0/0` and rotate any dev credentials before deploying.

## Client Build
```bash
npm run build:client
```

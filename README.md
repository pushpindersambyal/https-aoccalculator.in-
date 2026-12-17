# AOC Calculator — application foundation

Next.js App Router + TypeScript application foundation with Supabase-managed authentication.

## Included
- Email/password registration and login
- Google OAuth sign-in
- SMS OTP sign-in (requires configured SMS provider)
- Password reset email and update flow
- Auth callback and protected dashboard
- Supabase SSR cookie/session handling

## Setup
1. Install Node.js 20.9+ and run `npm install`.
2. Copy `.env.example` to `.env.local` and add the Supabase project URL and anon key.
3. Configure Supabase Site URL and redirect URLs for localhost and production, including `/auth/callback`.
4. Enable Google OAuth and configure its credentials in Supabase.
5. Configure an SMS provider and enable phone authentication before using OTP.
6. Run `npm run dev`.

## Security
- Only the Supabase publishable/anon key is used in browser code. Never expose or commit the service-role key.
- Supabase Auth manages password hashing, verification, token issuance, refresh and session lifecycle.
- Server-side authorization uses `auth.getUser()`; do not trust client-only state.
- Configure email/SMS rate limits, CAPTCHA, redirect allowlists, HTTPS, logging, backups and database Row Level Security before production.
- Market data, subscriptions, payments, admin roles, strategy calculations and alerts are not implemented yet.

## Deployment
Deploy to a Next.js-compatible host and set the same environment variables there. Update Supabase Site URL and allowed redirect URLs to the production domain.

## AOC dashboard development preview

The authenticated dashboard includes an options analytics workspace with
Overview, Option Chain, Strategy Lab and Watchlist views. The market-data
endpoint `/api/market/option-chain?symbol=NIFTY` currently uses clearly
labelled demonstration data for NIFTY, BANKNIFTY and FINNIFTY. It is not live
exchange data and must not be used for trading.

See [market data integration notes](docs/MARKET-DATA-INTEGRATION.md) before
connecting a licensed provider. No broker order placement is implemented.

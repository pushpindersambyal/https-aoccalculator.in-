# MarketPulse Pro — Order Block prototype

Responsive Order Block / Smart Money Concepts prototype and shared Web + Android production architecture.

## Authentication implementation

This repository now includes a Keycloak-based authentication starter for three access roles: `free`, `premium`, and `admin`.

- Keycloak realm and public OIDC clients: `infra/keycloak/realm-export.json`
- Local Keycloak service: `infra/docker-compose.yml`
- FastAPI JWT verification and role guards: `backend/app/`
- Next.js browser integration: `web/src/`
- React Native PKCE and secure token storage: `mobile/src/auth.ts`
- Setup and production checklist: `docs/AUTHENTICATION.md`

See [Authentication setup](docs/AUTHENTICATION.md) before running the services. The web dashboard is a Next.js app in `web/`; run `cd web && npm install && cp .env.example .env.local && npm run dev` for local development.

## Important status

The repository's original prototype description refers to an `index.html`, but no application source was present on the inspected `main` branch. The authentication files are therefore an integration scaffold, not a complete runnable Next.js or React Native application. They have not been deployed or security-tested. Configure the real Keycloak issuer, API audience, redirect URIs, role provisioning, HTTPS and secrets before production.

All market prices, OI, zones, signals and watchlist values in the described prototype are simulated. They are not connected to NSE, TrueData, a broker or an order-routing system. Do not trade from demo values.

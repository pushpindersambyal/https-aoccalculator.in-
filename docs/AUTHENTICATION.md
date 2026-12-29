# MarketPulse Pro authentication

## Components and trust boundaries

- Keycloak realm: `marketpulse`; performs user authentication, MFA, password policy, account recovery and token issuance.
- Public OIDC clients: `marketpulse-web` and `marketpulse-android`. They use Authorization Code + PKCE (S256); no client secret is embedded in either app.
- Resource server: FastAPI validates access-token signature using the realm JWKS, exact issuer, audience, expiry and required claims.
- Roles: realm roles `free`, `premium`, `admin`. Assign exactly one commercial tier to a user; `admin` is an administrative role and should be granted separately.
- Provider credentials (including TrueData) are server-side secrets and are never sent to browsers or mobile apps.

## Request flow

1. Web or Android starts the OIDC Authorization Code flow with PKCE.
2. Keycloak authenticates the user and redirects an authorization code to the registered redirect URI.
3. The native OIDC client exchanges the code plus PKCE verifier for tokens.
4. The client sends the access token as `Authorization: Bearer <token>` to FastAPI.
5. FastAPI selects the signing key from JWKS and verifies RS256 signature, issuer, audience, expiry and required claims.
6. FastAPI reads `realm_access.roles` and applies role dependencies.
7. Client refreshes before expiry using the refresh token; Keycloak refresh-token rotation/revocation policy should be configured and tested in the deployed realm.

## Local setup

1. Copy `infra/.env.example` to `infra/.env` (create it) and set a unique admin password. Do not commit secrets.
2. Run `docker compose --env-file infra/.env -f infra/docker-compose.yml up -d`.
3. Open Keycloak at `http://localhost:8080`, sign in to the admin console, select realm `marketpulse`.
4. The API client is registered as a confidential resource/audience identifier. No client secret is needed for the bearer-token verification shown here; add a generated secret only if you later implement a separate server-to-server OAuth client.
5. The realm import enables self-registration and configures the default composite role to grant `free`. Verify the default role assignment in the Keycloak admin console after import. Assign `premium` only through trusted admin/payment provisioning; grant `admin` only to platform administrators.
6. Configure the Next.js and FastAPI environment variables from the respective `.env.example` files.
7. Run the API: `cd backend && python -m venv .venv && . .venv/bin/activate && pip install -r requirements.txt && uvicorn app.main:app --reload`.
8. From the `web` directory run `npm install`, copy `.env.example` to `.env.local`, then run `npm run dev`. The Next.js app is served at `http://localhost:3000`. The root layout already mounts `AuthProvider`; the Login and Create account buttons use Keycloak-hosted authentication pages. Account recovery is available from the Keycloak login page when `resetPasswordAllowed` is enabled.
9. Install `react-native-app-auth` and `react-native-keychain` in the native app; configure Android intent filters and iOS URL schemes to match the registered redirect URI.

## Production checklist

- Use HTTPS everywhere and a stable public Keycloak issuer URL. The `iss` value must exactly match `OIDC_ISSUER`.
- Configure the API audience mapper so access tokens contain `aud: marketpulse-api`. Do not weaken audience validation to make tokens pass.
- Configure exact redirect URIs and web origins; remove localhost and wildcard entries in production.
- Use a separate Keycloak database with encrypted backups, persistent storage, restricted admin access and a supported production Keycloak deployment (not `start-dev`).
- Enable MFA for administrators, brute-force protection, password policy and account recovery controls.
- Set short access-token lifetimes and refresh-token rotation/revocation policy in Keycloak. Test refresh reuse detection and logout behavior.
- Keep web access tokens in memory. Do not put access or refresh tokens in localStorage, sessionStorage, URLs, analytics or logs. For higher assurance, use a dedicated Next.js BFF with server-side encrypted sessions and HttpOnly cookies.
- Mobile tokens belong in OS-backed Keychain/Keystore storage; do not use AsyncStorage.
- Apply authorization on the API, not only by hiding UI. Add ownership checks for user-specific watchlists and preferences.
- Add tests for expired tokens, wrong issuer, wrong audience, unknown signing key, missing role, revoked sessions and JWKS rotation.
- Add a controlled user-provisioning process for paid entitlements; never let a client self-assign `premium` or `admin`.

## API examples

- `GET /api/v1/auth/me`: authenticated user identity and recognized roles.
- `GET /api/v1/market/demo`: any authenticated role.
- `GET /api/v1/admin/health`: admin only.

The code in this starter is an integration scaffold. The compose file uses Keycloak `start-dev` and is for local development only. Before production launch, use a supported production Keycloak deployment with PostgreSQL, pin dependency versions, add automated tests, configure deployment secrets and health monitoring, and validate the audience/role mapper configuration end to end.

# AOC market-data integration

## Current state

The application uses an explicitly labelled demo provider. The endpoint
`GET /api/market/option-chain?symbol=NIFTY` returns illustrative data for
NIFTY, BANKNIFTY and FINNIFTY. It is not connected to NSE and is not suitable
for trading.

## Provider adapter boundary

The dashboard should depend on the normalized `OptionChainResponse` contract
in `src/lib/market/types.ts`, not on any vendor-specific response. A licensed
provider adapter can later normalize its quote and option-chain payloads into
this contract.

## Before enabling live data

1. Select a provider whose agreement explicitly permits the intended display,
   storage, redistribution and user access.
2. Keep API secrets server-side in deployment environment variables.
3. Implement authenticated server routes and per-user authorization.
4. Add provider rate-limit handling, reconnect logic, stale-data detection,
   exchange timestamps and market-session state.
5. Verify lot sizes, expiries, instrument tokens and symbol mappings from the
   provider's current instrument master.
6. Add monitoring, audit logs and tests for missing, delayed and malformed data.
7. Display the provider name, exchange timestamp and live/delayed status.

Never label cached, delayed or demo values as live. Do not place broker orders
until a separate, explicitly authorized order-management integration has been
implemented and tested.

# Architecture Sample

This public repository is a reduced engineering sample. The private StockZeo app has more UI, platform code, deployment config, and operational wiring. This folder keeps the parts that are useful for code review without making the product cloneable.

## Core Flows

1. The client submits an authenticated trade request with `symbol`, `side`, and `quantity`.
2. The server normalizes input and fetches the current market quote independently.
3. The trading engine validates available cash or shares.
4. The repository commits portfolio, holding, trade, and daily history changes together.
5. Account views read from portfolio, holding, trade, and history tables rather than trusting client state.

## Public-Safe Samples

- `src/api/trade-handler.ts` shows the API boundary and dependency injection.
- `src/core/trading.ts` shows order validation and weighted-average-cost math.
- `src/core/portfolio.ts` shows allocation, unrealized gain/loss, and history snapshots.
- `src/core/market-cache.ts` shows stale-while-revalidate market-data caching.
- `src/core/rate-limit.ts` shows request throttling for auth and trading actions.
- `src/core/goals.ts` shows challenge/achievement rule evaluation.
- `src/db/schema.sql` shows a simplified schema and RLS boundary.

## Security Principles

- Never trust frontend-submitted trade prices.
- Scope user-owned rows by authenticated user ID.
- Keep service-role operations server-only.
- Rate-limit mutation-heavy routes.
- Keep market-data cache writes behind server logic.
- Publish only sample code, not production deployment details or private configuration.

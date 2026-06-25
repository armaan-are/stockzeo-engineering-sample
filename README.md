# StockZeo Public Sample

This repository is a public, non-deployable sample of StockZeo's backend design. It is intentionally not the full product.

StockZeo is a full paper-trading platform where users create an account, start with virtual cash, search stocks, place simulated market orders, track holdings, review portfolio performance, and learn investing mechanics without risking real money. The private production project includes the complete web experience, authentication, Supabase-backed account data, market-data integrations, support pages, and deployment setup.

- Live app: [stockzeo.com](https://stockzeo.com)
- Portfolio: [armaanare.com](https://armaanare.com)

This sample focuses on the parts recruiters should be able to review safely: API shape, trade validation, portfolio math, database boundaries, market-data caching, rate limiting, challenge logic, and tests.

## Engineering Highlights

- Server-trusted market-order execution with weighted-average-cost updates
- Portfolio snapshot math for cash, holdings value, allocation, and unrealized gain/loss
- Daily history point generation for database-backed performance charts
- Stale-while-revalidate cache pattern for market-data reads
- Sliding-window rate limiter for mutation-heavy routes
- Challenge/achievement goal evaluator for product gamification
- Simplified PostgreSQL schema excerpt with row-level-security boundaries

## What's Included

- A minimal trade API handler pattern
- Server-side buy/sell validation
- Portfolio and holding update calculations
- Market-cache and rate-limit examples
- Challenge goal evaluation logic
- Database schema excerpt with row-level-security notes
- Unit tests for trading, portfolio, infrastructure, and goal behavior

## What's Not Included

- Full production web app or UI
- Private Supabase project details
- Deployment config for any live host
- Product telemetry
- Production assets, screenshots, videos, native app code, or app icons
- Real environment variables, API keys, QA users, or admin emails

## Run Tests

```bash
npm install
npm run typecheck
npm test
```

## File Guide

- `src/api/trade-handler.ts` shows how a route can parse requests while keeping execution price on the server.
- `src/core/trading.ts` handles buy/sell validation and holding updates.
- `src/core/portfolio.ts` builds account snapshots and daily history points.
- `src/core/market-cache.ts` demonstrates stale-while-revalidate cache behavior.
- `src/core/rate-limit.ts` demonstrates request throttling.
- `src/core/goals.ts` evaluates challenge and achievement-style rules.
- `src/db/schema.sql` documents the public-safe database shape.
- `docs/architecture.md` summarizes the private app's system design at a safe level.

## Design Notes

The sample uses dependency-injected interfaces instead of a real database client. In the private app, those interfaces are backed by authenticated server routes and Supabase/PostgreSQL. The public sample keeps the important security rule visible: clients may request a trade, but the server independently fetches the market price and validates funds or share ownership before writing any portfolio changes.

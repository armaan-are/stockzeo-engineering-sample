import assert from "node:assert/strict";
import test from "node:test";

import { buildPortfolioSnapshot, createDailyHistoryPoint } from "../src/core/portfolio.ts";

test("builds allocation and unrealized gain/loss from holdings", () => {
  const snapshot = buildPortfolioSnapshot(
    { cashBalance: 250, realizedGainLoss: 15 },
    [
      {
        symbol: "AAPL",
        companyName: "Apple Inc.",
        quantity: 2,
        averageCost: 100,
        currentPrice: 125,
      },
      {
        symbol: "MSFT",
        companyName: "Microsoft Corp.",
        quantity: 1,
        averageCost: 300,
        currentPrice: 280,
      },
    ]
  );

  assert.equal(snapshot.holdingsValue, 530);
  assert.equal(snapshot.totalValue, 780);
  assert.equal(snapshot.unrealizedGainLoss, 30);
  assert.deepEqual(snapshot.allocation, [
    { symbol: "AAPL", marketValue: 250, weight: 0.3205 },
    { symbol: "MSFT", marketValue: 280, weight: 0.359 },
  ]);
});

test("creates a daily portfolio history point", () => {
  const snapshot = buildPortfolioSnapshot({ cashBalance: 1000, realizedGainLoss: 0 }, []);

  assert.deepEqual(createDailyHistoryPoint(snapshot, "2026-06-25"), {
    recordedOn: "2026-06-25",
    cashBalance: 1000,
    totalValue: 1000,
  });
});

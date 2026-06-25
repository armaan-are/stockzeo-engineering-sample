import assert from "node:assert/strict";
import test from "node:test";

import { evaluateGoalRule } from "../src/core/goals.ts";

test("evaluates realized-profit and closed-position challenge rules", () => {
  const progress = evaluateGoalRule(
    {
      minProfit: 50,
      minProfitableSales: 2,
      requireClosed: true,
    },
    [
      { side: "buy", symbol: "AAPL", totalAmount: 100 },
      { side: "sell", symbol: "AAPL", totalAmount: 140, realizedGainLoss: 40 },
      { side: "buy", symbol: "MSFT", totalAmount: 200 },
      { side: "sell", symbol: "MSFT", totalAmount: 215, realizedGainLoss: 15 },
    ],
    0
  );

  assert.equal(progress.completed, true);
  assert.equal(progress.realizedProfit, 55);
  assert.equal(progress.sales, 2);
});

test("requires one profitable sale from each required group", () => {
  const progress = evaluateGoalRule(
    {
      requiredGroups: [
        ["AAPL", "MSFT"],
        ["JPM", "BAC"],
      ],
    },
    [
      { side: "sell", symbol: "MSFT", totalAmount: 120, realizedGainLoss: 20 },
      { side: "sell", symbol: "JPM", totalAmount: 80, realizedGainLoss: 5 },
    ]
  );

  assert.equal(progress.completed, true);
});

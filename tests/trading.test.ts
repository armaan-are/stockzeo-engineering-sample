import assert from "node:assert/strict";
import test from "node:test";

import { handleTradeRequest } from "../src/api/trade-handler.ts";
import { executeMarketTrade } from "../src/core/trading.ts";

test("buy orders use server quote and update weighted average cost", () => {
  const result = executeMarketTrade(
    { userId: "user-1", symbol: "AAPL", side: "buy", quantity: 2 },
    { symbol: "AAPL", companyName: "Apple Inc.", price: 125 },
    {
      portfolio: { cashBalance: 1000, realizedGainLoss: 0 },
      holding: {
        symbol: "AAPL",
        companyName: "Apple Inc.",
        quantity: 1,
        averageCost: 100,
        currentPrice: 100,
      },
    }
  );

  assert.equal(result.portfolio.cashBalance, 750);
  assert.equal(result.holding?.quantity, 3);
  assert.equal(result.holding?.averageCost, 116.6667);
  assert.equal(result.trade.price, 125);
});

test("buy orders reject insufficient cash", () => {
  assert.throws(
    () =>
      executeMarketTrade(
        { userId: "user-1", symbol: "MSFT", side: "buy", quantity: 20 },
        { symbol: "MSFT", companyName: "Microsoft Corp.", price: 100 },
        { portfolio: { cashBalance: 999, realizedGainLoss: 0 } }
      ),
    /Insufficient cash/
  );
});

test("sell orders reject insufficient shares", () => {
  assert.throws(
    () =>
      executeMarketTrade(
        { userId: "user-1", symbol: "NVDA", side: "sell", quantity: 5 },
        { symbol: "NVDA", companyName: "NVIDIA Corp.", price: 90 },
        {
          portfolio: { cashBalance: 1000, realizedGainLoss: 0 },
          holding: {
            symbol: "NVDA",
            companyName: "NVIDIA Corp.",
            quantity: 1,
            averageCost: 80,
            currentPrice: 90,
          },
        }
      ),
    /Insufficient shares/
  );
});

test("sell orders update cash and realized gain loss", () => {
  const result = executeMarketTrade(
    { userId: "user-1", symbol: "TSLA", side: "sell", quantity: 2 },
    { symbol: "TSLA", companyName: "Tesla Inc.", price: 110 },
    {
      portfolio: { cashBalance: 100, realizedGainLoss: 5 },
      holding: {
        symbol: "TSLA",
        companyName: "Tesla Inc.",
        quantity: 3,
        averageCost: 90,
        currentPrice: 110,
      },
    }
  );

  assert.equal(result.portfolio.cashBalance, 320);
  assert.equal(result.portfolio.realizedGainLoss, 45);
  assert.equal(result.holding?.quantity, 1);
});

test("handler ignores client price and fetches a server-side quote", async () => {
  let committed = false;

  const response = await handleTradeRequest(
    {
      userId: "user-1",
      symbol: "spy",
      side: "buy",
      quantity: "1",
    },
    {
      marketData: {
        async getQuote(symbol) {
          assert.equal(symbol, "SPY");
          return { symbol: "SPY", companyName: "SPDR S&P 500 ETF Trust", price: 500 };
        },
      },
      repository: {
        async getPortfolioState(userId, symbol) {
          assert.equal(userId, "user-1");
          assert.equal(symbol, "SPY");
          return { portfolio: { cashBalance: 1000, realizedGainLoss: 0 } };
        },
        async commitTrade(result) {
          committed = true;
          assert.equal(result.trade.totalAmount, 500);
        },
      },
    }
  );

  assert.equal(response.status, 200);
  assert.equal(response.body.portfolio.cashBalance, 500);
  assert.equal(committed, true);
});

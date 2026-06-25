import type { ExecutedTrade, Holding, Portfolio, Quote, TradeRequest } from "./types.ts";

export type TradeState = {
  portfolio: Portfolio;
  holding?: Holding;
};

export type TradeResult = {
  portfolio: Portfolio;
  holding?: Holding;
  trade: ExecutedTrade;
};

const MONEY_PRECISION = 2;
const SHARE_PRECISION = 6;

export function executeMarketTrade(
  request: TradeRequest,
  quote: Quote,
  state: TradeState
): TradeResult {
  validateTradeRequest(request);
  validateQuote(quote, request.symbol);

  return request.side === "buy"
    ? executeBuy(request, quote, state)
    : executeSell(request, quote, state);
}

function executeBuy(request: TradeRequest, quote: Quote, state: TradeState): TradeResult {
  const totalAmount = roundMoney(request.quantity * quote.price);

  if (state.portfolio.cashBalance < totalAmount) {
    throw new Error("Insufficient cash balance.");
  }

  const currentQuantity = state.holding?.quantity ?? 0;
  const currentCostBasis = currentQuantity * (state.holding?.averageCost ?? 0);
  const nextQuantity = roundShares(currentQuantity + request.quantity);
  const nextAverageCost = roundPrice((currentCostBasis + totalAmount) / nextQuantity);

  return {
    portfolio: {
      ...state.portfolio,
      cashBalance: roundMoney(state.portfolio.cashBalance - totalAmount),
    },
    holding: {
      symbol: quote.symbol,
      companyName: quote.companyName,
      quantity: nextQuantity,
      averageCost: nextAverageCost,
      currentPrice: quote.price,
    },
    trade: buildTrade(request, quote, totalAmount),
  };
}

function executeSell(request: TradeRequest, quote: Quote, state: TradeState): TradeResult {
  if (!state.holding || state.holding.quantity < request.quantity) {
    throw new Error("Insufficient shares.");
  }

  const totalAmount = roundMoney(request.quantity * quote.price);
  const costBasis = roundMoney(request.quantity * state.holding.averageCost);
  const realizedGainLoss = roundMoney(totalAmount - costBasis);
  const nextQuantity = roundShares(state.holding.quantity - request.quantity);

  return {
    portfolio: {
      cashBalance: roundMoney(state.portfolio.cashBalance + totalAmount),
      realizedGainLoss: roundMoney(state.portfolio.realizedGainLoss + realizedGainLoss),
    },
    holding:
      nextQuantity > 0
        ? {
            ...state.holding,
            quantity: nextQuantity,
            currentPrice: quote.price,
          }
        : undefined,
    trade: buildTrade(request, quote, totalAmount),
  };
}

function buildTrade(request: TradeRequest, quote: Quote, totalAmount: number): ExecutedTrade {
  return {
    userId: request.userId,
    symbol: quote.symbol,
    side: request.side,
    quantity: request.quantity,
    price: quote.price,
    totalAmount,
  };
}

function validateTradeRequest(request: TradeRequest) {
  if (!request.userId) {
    throw new Error("Authenticated user is required.");
  }

  if (!/^[A-Z][A-Z0-9.-]{0,9}$/.test(request.symbol)) {
    throw new Error("Invalid stock symbol.");
  }

  if (request.quantity <= 0 || !Number.isFinite(request.quantity)) {
    throw new Error("Trade quantity must be positive.");
  }
}

function validateQuote(quote: Quote, requestedSymbol: string) {
  if (quote.symbol !== requestedSymbol || quote.price <= 0 || !Number.isFinite(quote.price)) {
    throw new Error("Unable to verify market price.");
  }
}

function roundMoney(value: number) {
  return Number(value.toFixed(MONEY_PRECISION));
}

function roundPrice(value: number) {
  return Number(value.toFixed(4));
}

function roundShares(value: number) {
  return Number(value.toFixed(SHARE_PRECISION));
}

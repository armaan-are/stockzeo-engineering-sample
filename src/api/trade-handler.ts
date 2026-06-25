import { executeMarketTrade } from "../core/trading.ts";
import type { Quote, TradeRequest, TradeSide } from "../core/types.ts";

export type TradeRepository = {
  getPortfolioState(userId: string, symbol: string): Promise<Parameters<typeof executeMarketTrade>[2]>;
  commitTrade(result: ReturnType<typeof executeMarketTrade>): Promise<void>;
};

export type MarketDataProvider = {
  getQuote(symbol: string): Promise<Quote>;
};

export type TradeHttpInput = {
  userId?: string;
  symbol?: string;
  side?: string;
  quantity?: unknown;
};

export async function handleTradeRequest(
  input: TradeHttpInput,
  dependencies: {
    repository: TradeRepository;
    marketData: MarketDataProvider;
  }
) {
  const request = parseTradeInput(input);

  // Price is fetched server-side. The client never submits the execution price.
  const [quote, state] = await Promise.all([
    dependencies.marketData.getQuote(request.symbol),
    dependencies.repository.getPortfolioState(request.userId, request.symbol),
  ]);

  const result = executeMarketTrade(request, quote, state);
  await dependencies.repository.commitTrade(result);

  return {
    status: 200,
    body: {
      trade: result.trade,
      portfolio: result.portfolio,
      holding: result.holding ?? null,
    },
  };
}

function parseTradeInput(input: TradeHttpInput): TradeRequest {
  const symbol = input.symbol?.trim().toUpperCase() ?? "";
  const quantity = typeof input.quantity === "number" ? input.quantity : Number(input.quantity);

  return {
    userId: input.userId ?? "",
    symbol,
    side: parseSide(input.side),
    quantity,
  };
}

function parseSide(side: string | undefined): TradeSide {
  if (side === "buy" || side === "sell") {
    return side;
  }

  throw new Error("Trade side must be buy or sell.");
}

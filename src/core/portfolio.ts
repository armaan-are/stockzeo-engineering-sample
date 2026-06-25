import type { Holding, Portfolio } from "./types.ts";

export type PortfolioSnapshot = {
  cashBalance: number;
  holdingsValue: number;
  totalValue: number;
  unrealizedGainLoss: number;
  realizedGainLoss: number;
  allocation: Array<{
    symbol: string;
    marketValue: number;
    weight: number;
  }>;
};

export function buildPortfolioSnapshot(
  portfolio: Portfolio,
  holdings: Holding[]
): PortfolioSnapshot {
  const enrichedHoldings = holdings.map((holding) => {
    const marketValue = toMoney(holding.quantity * holding.currentPrice);
    const costBasis = toMoney(holding.quantity * holding.averageCost);

    return {
      symbol: holding.symbol,
      marketValue,
      unrealizedGainLoss: toMoney(marketValue - costBasis),
    };
  });

  const holdingsValue = toMoney(
    enrichedHoldings.reduce((total, holding) => total + holding.marketValue, 0)
  );
  const totalValue = toMoney(portfolio.cashBalance + holdingsValue);
  const unrealizedGainLoss = toMoney(
    enrichedHoldings.reduce((total, holding) => total + holding.unrealizedGainLoss, 0)
  );

  return {
    cashBalance: toMoney(portfolio.cashBalance),
    holdingsValue,
    totalValue,
    unrealizedGainLoss,
    realizedGainLoss: toMoney(portfolio.realizedGainLoss),
    allocation: enrichedHoldings.map((holding) => ({
      symbol: holding.symbol,
      marketValue: holding.marketValue,
      weight: totalValue > 0 ? roundPercent(holding.marketValue / totalValue) : 0,
    })),
  };
}

export function createDailyHistoryPoint(snapshot: PortfolioSnapshot, recordedOn: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(recordedOn)) {
    throw new Error("recordedOn must use YYYY-MM-DD format.");
  }

  return {
    recordedOn,
    cashBalance: snapshot.cashBalance,
    totalValue: snapshot.totalValue,
  };
}

function toMoney(value: number) {
  return Number(value.toFixed(2));
}

function roundPercent(value: number) {
  return Number(value.toFixed(4));
}

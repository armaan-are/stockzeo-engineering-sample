export type GoalRule = {
  maxBuyAmount?: number;
  maxSales?: number;
  minProfit?: number;
  minProfitableSales?: number;
  minProfitableSymbols?: number;
  profitableSymbols?: string[];
  requireClosed?: boolean;
  requireLoss?: boolean;
  requireNoLoss?: boolean;
  requiredGroups?: string[][];
  singleSymbolOnly?: boolean;
};

export type GoalTrade = {
  side: "buy" | "sell";
  symbol: string;
  totalAmount: number;
  realizedGainLoss?: number;
};

export type GoalProgress = {
  completed: boolean;
  realizedProfit: number;
  sales: number;
  description: string;
};

export function evaluateGoalRule(
  rule: GoalRule,
  trades: GoalTrade[],
  openHoldingsCount = 0
): GoalProgress {
  const sales = trades.filter((trade) => trade.side === "sell");
  const buys = trades.filter((trade) => trade.side === "buy");
  const realizedProfit = toMoney(
    sales.reduce((sum, trade) => sum + (trade.realizedGainLoss ?? 0), 0)
  );
  const profitableSales = sales.filter((trade) => (trade.realizedGainLoss ?? 0) > 0);
  const profitableSymbols = new Set(profitableSales.map((trade) => normalizeSymbol(trade.symbol)));
  const allSymbols = new Set(trades.map((trade) => normalizeSymbol(trade.symbol)));
  const groupsSatisfied = (rule.requiredGroups ?? []).every((group) =>
    group.some((symbol) => profitableSymbols.has(normalizeSymbol(symbol)))
  );

  const completed =
    realizedProfit >= (rule.minProfit ?? 0) &&
    profitableSales.length >= (rule.minProfitableSales ?? 0) &&
    profitableSymbols.size >= (rule.minProfitableSymbols ?? 0) &&
    (!rule.profitableSymbols ||
      rule.profitableSymbols.every((symbol) => profitableSymbols.has(normalizeSymbol(symbol)))) &&
    (!rule.requireLoss || sales.some((trade) => (trade.realizedGainLoss ?? 0) < 0)) &&
    (!rule.requireNoLoss || sales.every((trade) => (trade.realizedGainLoss ?? 0) > 0)) &&
    (!rule.maxSales || sales.length <= rule.maxSales) &&
    (!rule.maxBuyAmount || buys.every((trade) => trade.totalAmount <= rule.maxBuyAmount!)) &&
    (!rule.singleSymbolOnly || allSymbols.size <= 1) &&
    (!rule.requireClosed || openHoldingsCount === 0) &&
    groupsSatisfied;

  return {
    completed,
    realizedProfit,
    sales: sales.length,
    description: `$${realizedProfit.toFixed(2)} realized / $${(rule.minProfit ?? 0).toFixed(2)} target`,
  };
}

function normalizeSymbol(symbol: string) {
  return symbol.trim().toUpperCase();
}

function toMoney(value: number) {
  return Number(value.toFixed(2));
}

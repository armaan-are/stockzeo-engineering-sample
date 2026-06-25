export type TradeSide = "buy" | "sell";

export type Holding = {
  symbol: string;
  companyName: string;
  quantity: number;
  averageCost: number;
  currentPrice: number;
};

export type Portfolio = {
  cashBalance: number;
  realizedGainLoss: number;
};

export type TradeRequest = {
  userId: string;
  symbol: string;
  side: TradeSide;
  quantity: number;
};

export type Quote = {
  symbol: string;
  companyName: string;
  price: number;
};

export type ExecutedTrade = {
  userId: string;
  symbol: string;
  side: TradeSide;
  quantity: number;
  price: number;
  totalAmount: number;
};

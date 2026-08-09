export type TimeFrame = "1D" | "1W" | "1M" | "3M" | "1Y" | "5Y" | "MAX";

export type ChartType = "area" | "candlestick" | "line" | "comparison";

export type ChartTheme = "emerald" | "cyber" | "dark" | "amber";

export type PriceDirection = "up" | "down" | "flat";

export interface HistoricalPoint {
  timestamp: string;
  displayTime: string;
  price: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
  ma20?: number;
  ma50?: number;
  rsi?: number;
  upperBand?: number;
  lowerBand?: number;
}

export interface Stock {
  symbol: string;
  name: string;
  sector: string;
  price: number;
  previousClose: number;
  change: number;
  changePercent: number;
  high24h: number;
  low24h: number;
  week52High: number;
  week52Low: number;
  volume: number;
  avgVolume: number;
  marketCap: number; // in USD
  peRatio: number;
  dividendYield: number; // e.g. 1.25 for 1.25%
  description: string;
  lastUpdated: string;
  lastDirection?: PriceDirection;
  lastChangeTimestamp?: number;
  sparkline: number[];
  historicalData: Record<TimeFrame, HistoricalPoint[]>;
}

export interface PriceUpdateEvent {
  symbol: string;
  oldPrice: number;
  newPrice: number;
  change: number;
  changePercent: number;
  direction: PriceDirection;
  timestamp: number;
}

export interface TradeOrder {
  id: string;
  symbol: string;
  name: string;
  type: "BUY" | "SELL";
  shares: number;
  executionPrice: number;
  totalAmount: number;
  timestamp: string;
}

export interface PortfolioHolding {
  symbol: string;
  name: string;
  shares: number;
  avgCost: number;
  currentPrice: number;
  totalValue: number;
  totalPnl: number;
  totalPnlPercent: number;
}

export interface PriceAlert {
  id: string;
  symbol: string;
  targetPrice: number;
  condition: "ABOVE" | "BELOW";
  triggered: boolean;
  createdAt: string;
}

export interface TechnicalIndicatorsState {
  ma20: boolean;
  ma50: boolean;
  rsi: boolean;
  bollingerBands: boolean;
  volume: boolean;
}

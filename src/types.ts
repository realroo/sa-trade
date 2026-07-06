export type Timeframe = "1m" | "5m" | "15m" | "1h" | "4h" | "1d" | "1w" | "1M";

export interface IndicatorData {
  rsi: number;
  macd: string;
  ema20: number;
  ema50: number;
  support: number;
  resistance: number;
}

export interface TradeRecommendation {
  timeframe: string; // "15m" | "1h-5h" | "1d"
  direction: "BUY" | "SELL" | "SIDEWAYS" | "NEUTRAL";
  entryPrice: number;
  targetPrice: number;
  stopLoss: number;
  accuracy: number;
  logic: string;
}

export interface PredictionResult {
  symbol: string;
  signal: "BUY" | "SELL" | "NEUTRAL" | "SIDEWAYS";
  confidence: number;
  entryPrice: number;
  targetPrice: number;
  stopLoss: number;
  summary: string;
  reasons: string[];
  forecast15m: { signal: string; target: number; confidence: number };
  forecast1d: { signal: string; target: number; confidence: number };
  forecast1w: { signal: string; target: number; confidence: number };
  indicators: IndicatorData;
  trades?: TradeRecommendation[];
}

export interface OptionData {
  ltp: number;
  change: number;
  volume: number;
  oi: number;
  iv: number;
  delta?: number;
  gamma?: number;
}

export interface OptionChainItem {
  strikePrice: number;
  calls: OptionData;
  puts: OptionData;
}

export interface BalanceSheetItem {
  label: string;
  values: number[]; // values over the years
}

export interface BalanceSheet {
  years: string[];
  revenue: BalanceSheetItem;
  netIncome: BalanceSheetItem;
  assets: BalanceSheetItem;
  liabilities: BalanceSheetItem;
  equity: BalanceSheetItem;
}

export interface PerformanceStats {
  return1d: number;
  return1w: number;
  return1m: number;
  return3m: number;
  return1y: number;
  high52w: number;
  low52w: number;
}

export interface Candle {
  time: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface YearlyPerformance {
  year: string;
  returnPct: number;
  high: number;
  low: number;
}

export interface StockAsset {
  symbol: string;
  name: string;
  category: "index" | "crypto" | "commodity" | "stock";
  price: number;
  change: number;
  changePercent: number;
  volume: number;
  high: number;
  low: number;
  candles: Candle[];
  candles1m: Candle[];
  candles5m: Candle[];
  candles15m: Candle[];
  candles1h: Candle[];
  candles4h: Candle[];
  candles1d: Candle[];
  candles1w: Candle[];
  candles1M: Candle[];
  optionChain: OptionChainItem[];
  balanceSheet: BalanceSheet;
  performance: PerformanceStats;
  history5y: YearlyPerformance[];
}

export interface AlertRule {
  id: string;
  symbol: string;
  type: "ABOVE" | "BELOW";
  price: number;
  active: boolean;
  triggered: boolean;
  createdAt: string;
}

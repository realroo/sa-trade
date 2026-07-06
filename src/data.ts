import { StockAsset, Candle, OptionChainItem, BalanceSheet, PerformanceStats, YearlyPerformance } from "./types";

// Helper to generate realistic historical candles
export function generateCandles(startPrice: number, count: number, trend: "up" | "down" | "volatile"): Candle[] {
  const candles: Candle[] = [];
  let price = startPrice * 0.95; // start a bit lower to end near current price
  
  // Create mock dates
  const now = new Date();
  
  for (let i = count; i >= 0; i--) {
    const candleTime = new Date(now.getTime() - i * 24 * 60 * 60 * 1000); // Daily intervals for mock
    const changeFactor = trend === "up" ? 0.003 : trend === "down" ? -0.002 : 0.0005;
    const volatility = startPrice > 50000 ? 500 : startPrice > 10000 ? 100 : startPrice > 1000 ? 15 : 5;
    
    const open = price + (Math.random() - 0.5) * volatility + (price * changeFactor);
    const close = open + (Math.random() - 0.45) * volatility + (price * changeFactor);
    const high = Math.max(open, close) + Math.random() * (volatility * 0.6);
    const low = Math.min(open, close) - Math.random() * (volatility * 0.6);
    const volume = Math.floor(Math.random() * 100000) + 10000;
    
    price = close;
    
    candles.push({
      time: candleTime.toISOString().split("T")[0],
      open: parseFloat(open.toFixed(2)),
      high: parseFloat(high.toFixed(2)),
      low: parseFloat(low.toFixed(2)),
      close: parseFloat(close.toFixed(2)),
      volume,
    });
  }
  
  return candles;
}

// Generate realistic candles for other specific timeframes
export function generateCandlesForTimeframe(startPrice: number, count: number, trend: "up" | "down" | "volatile", timeframe: string): Candle[] {
  const candles: Candle[] = [];
  let price = startPrice * 0.95;
  const now = new Date();
  
  for (let i = count; i >= 0; i--) {
    let candleTime: Date;
    let timeString: string;
    
    if (timeframe === "1m") {
      candleTime = new Date(now.getTime() - i * 60 * 1000);
      timeString = candleTime.toTimeString().split(" ")[0].slice(0, 5); // "HH:MM"
    } else if (timeframe === "5m") {
      candleTime = new Date(now.getTime() - i * 5 * 60 * 1000);
      timeString = candleTime.toTimeString().split(" ")[0].slice(0, 5); // "HH:MM"
    } else if (timeframe === "15m") {
      candleTime = new Date(now.getTime() - i * 15 * 60 * 1000);
      timeString = candleTime.toTimeString().split(" ")[0].slice(0, 5); // "HH:MM"
    } else if (timeframe === "1h") {
      candleTime = new Date(now.getTime() - i * 60 * 60 * 1000);
      timeString = candleTime.toLocaleString("en-US", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit", hour12: false });
    } else if (timeframe === "4h") {
      candleTime = new Date(now.getTime() - i * 4 * 60 * 60 * 1000);
      timeString = candleTime.toLocaleString("en-US", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit", hour12: false });
    } else if (timeframe === "1d") {
      candleTime = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
      timeString = candleTime.toISOString().split("T")[0];
    } else if (timeframe === "1w") {
      candleTime = new Date(now.getTime() - i * 7 * 24 * 60 * 60 * 1000);
      timeString = candleTime.toISOString().split("T")[0];
    } else { // "1M"
      candleTime = new Date(now.getTime() - i * 30 * 24 * 60 * 60 * 1000);
      timeString = candleTime.toLocaleString("en-US", { year: "numeric", month: "short" });
    }
    
    const changeFactor = trend === "up" ? 0.003 : trend === "down" ? -0.002 : 0.0005;
    const volatility = startPrice > 50000 ? 500 : startPrice > 10000 ? 100 : startPrice > 1000 ? 15 : 5;
    
    const open = price + (Math.random() - 0.5) * volatility + (price * changeFactor);
    const close = open + (Math.random() - 0.45) * volatility + (price * changeFactor);
    const high = Math.max(open, close) + Math.random() * (volatility * 0.6);
    const low = Math.min(open, close) - Math.random() * (volatility * 0.6);
    const volume = Math.floor(Math.random() * 100000) + 10000;
    
    price = close;
    
    candles.push({
      time: timeString,
      open: parseFloat(open.toFixed(2)),
      high: parseFloat(high.toFixed(2)),
      low: parseFloat(low.toFixed(2)),
      close: parseFloat(close.toFixed(2)),
      volume,
    });
  }
  return candles;
}

// Generate realistic 5 years historical performance
export function generateHistory5y(startPrice: number, trend: "up" | "down" | "volatile"): YearlyPerformance[] {
  const years = ["2021", "2022", "2023", "2024", "2025"];
  let basePrice = startPrice * (trend === "up" ? 0.45 : trend === "down" ? 1.4 : 0.8);
  return years.map((year) => {
    const isUp = trend === "up" || (trend === "volatile" && Math.random() > 0.4);
    const returnPct = parseFloat((isUp ? (5 + Math.random() * 45) : (-10 - Math.random() * 25)).toFixed(2));
    const nextPrice = basePrice * (1 + returnPct / 100);
    const high = Math.max(basePrice, nextPrice) * (1 + Math.random() * 0.1);
    const low = Math.min(basePrice, nextPrice) * (1 - Math.random() * 0.1);
    basePrice = nextPrice;
    return {
      year,
      returnPct,
      high: parseFloat(high.toFixed(2)),
      low: parseFloat(low.toFixed(2)),
    };
  });
}

// Helper: Standard Cumulative Normal Distribution Function (approximated)
function cnd(x: number): number {
  const a1 = 0.319381530;
  const a2 = -0.356563782;
  const a3 = 1.781477937;
  const a4 = -1.821255978;
  const a5 = 1.330274429;
  const L = Math.abs(x);
  const K = 1.0 / (1.0 + 0.2316419 * L);
  let d = 1.0 - 1.0 / Math.sqrt(2 * Math.PI) * Math.exp(-L * L / 2) * (a1 * K + a2 * Math.pow(K, 2) + a3 * Math.pow(K, 3) + a4 * Math.pow(K, 4) + a5 * Math.pow(K, 5));
  if (x < 0) {
    d = 1.0 - d;
  }
  return d;
}

// Helper: Standard Normal Probability Density Function
function npdf(x: number): number {
  return (1.0 / Math.sqrt(2 * Math.PI)) * Math.exp(-x * x / 2);
}

// Helper: Black-Scholes Pricing for European options with Greeks
export function blackScholes(
  S: number, // Spot Price
  K: number, // Strike Price
  T: number, // Time to maturity (years)
  r: number, // Risk-free rate (decimal, e.g. 0.05)
  v: number, // Volatility (decimal, e.g. 0.20)
  type: "call" | "put"
) {
  if (S <= 0 || K <= 0 || T <= 0 || v <= 0) {
    return { price: 0.01, delta: type === "call" ? 0.5 : -0.5, gamma: 0 };
  }
  
  const d1 = (Math.log(S / K) + (r + (v * v) / 2) * T) / (v * Math.sqrt(T));
  const d2 = d1 - v * Math.sqrt(T);
  
  let price = 0;
  let delta = 0;
  
  if (type === "call") {
    price = S * cnd(d1) - K * Math.exp(-r * T) * cnd(d2);
    delta = cnd(d1);
  } else {
    price = K * Math.exp(-r * T) * cnd(-d2) - S * cnd(-d1);
    delta = cnd(d1) - 1;
  }
  
  const gamma = npdf(d1) / (S * v * Math.sqrt(T));
  
  return {
    price: Math.max(0.01, price),
    delta,
    gamma
  };
}

// Generate procedurally accurate option chains around current price using Black-Scholes model
export function generateOptionChain(currentPrice: number, strikeStep: number): OptionChainItem[] {
  const chain: OptionChainItem[] = [];
  const baseStrike = Math.round(currentPrice / strikeStep) * strikeStep;
  
  const T = 30 / 365; // 30 days to expiration
  const r = 0.05;     // 5% risk-free rate
  
  // Generate 7 strike prices above and 7 below
  for (let i = -7; i <= 7; i++) {
    const strike = baseStrike + i * strikeStep;
    
    // Generate realistic Implied Volatilities (IV %)
    const callIvPct = 15 + Math.random() * 15;
    const putIvPct = 16 + Math.random() * 14;
    
    const callIvDecimal = callIvPct / 100;
    const putIvDecimal = putIvPct / 100;
    
    const callBs = blackScholes(currentPrice, strike, T, r, callIvDecimal, "call");
    const putBs = blackScholes(currentPrice, strike, T, r, putIvDecimal, "put");
    
    const callChange = (Math.random() - 0.48) * 15;
    const putChange = (Math.random() - 0.52) * 15;
    
    chain.push({
      strikePrice: strike,
      calls: {
        ltp: parseFloat(callBs.price.toFixed(2)),
        change: parseFloat(callChange.toFixed(2)),
        volume: Math.floor(Math.random() * 50000) + (strike < currentPrice ? 1000 : 200),
        oi: Math.floor(Math.random() * 12000) + 100,
        iv: parseFloat(callIvPct.toFixed(2)),
        delta: parseFloat(callBs.delta.toFixed(4)),
        gamma: parseFloat(callBs.gamma.toFixed(6)),
      },
      puts: {
        ltp: parseFloat(putBs.price.toFixed(2)),
        change: parseFloat(putChange.toFixed(2)),
        volume: Math.floor(Math.random() * 50000) + (strike > currentPrice ? 1000 : 200),
        oi: Math.floor(Math.random() * 12000) + 100,
        iv: parseFloat(putIvPct.toFixed(2)),
        delta: parseFloat(putBs.delta.toFixed(4)),
        gamma: parseFloat(putBs.gamma.toFixed(6)),
      }
    });
  }
  
  return chain;
}

// Generate multi-year balance sheets
export function generateBalanceSheet(symbol: string, scaleMultiplier: number): BalanceSheet {
  const years = ["2023", "2024", "2025", "2026 (Est)"];
  
  // Revenues increasing slightly
  const revenueBase = 1200 * scaleMultiplier;
  const netIncomeBase = 150 * scaleMultiplier;
  const assetsBase = 5000 * scaleMultiplier;
  
  return {
    years,
    revenue: {
      label: "Total Revenue (Cr INR / M USD)",
      values: [
        Math.floor(revenueBase * 0.85),
        Math.floor(revenueBase * 0.95),
        Math.floor(revenueBase * 1.08),
        Math.floor(revenueBase * 1.25),
      ]
    },
    netIncome: {
      label: "Net Income (Cr INR / M USD)",
      values: [
        Math.floor(netIncomeBase * 0.8),
        Math.floor(netIncomeBase * 0.98),
        Math.floor(netIncomeBase * 1.15),
        Math.floor(netIncomeBase * 1.3),
      ]
    },
    assets: {
      label: "Total Assets",
      values: [
        Math.floor(assetsBase * 0.9),
        Math.floor(assetsBase * 1.0),
        Math.floor(assetsBase * 1.12),
        Math.floor(assetsBase * 1.22),
      ]
    },
    liabilities: {
      label: "Total Liabilities",
      values: [
        Math.floor(assetsBase * 0.45 * 0.92),
        Math.floor(assetsBase * 0.43 * 1.0),
        Math.floor(assetsBase * 0.4 * 1.12),
        Math.floor(assetsBase * 0.38 * 1.22),
      ]
    },
    equity: {
      label: "Shareholder Equity",
      values: [
        Math.floor(assetsBase * 0.45),
        Math.floor(assetsBase * 0.57),
        Math.floor(assetsBase * 0.72),
        Math.floor(assetsBase * 0.84),
      ]
    }
  };
}

// Generate performance details
export function generatePerformance(symbol: string, trend: "up" | "down" | "volatile", currentPrice: number): PerformanceStats {
  const mult = trend === "up" ? 1.5 : trend === "down" ? -0.8 : 0.2;
  return {
    return1d: parseFloat(( (Math.random() - 0.45) * 3 * (mult > 0 ? 1 : 0.5) ).toFixed(2)),
    return1w: parseFloat(( (Math.random() - 0.4) * 6 * mult ).toFixed(2)),
    return1m: parseFloat(( (Math.random() - 0.3) * 15 * mult ).toFixed(2)),
    return3m: parseFloat(( (Math.random() - 0.2) * 28 * mult ).toFixed(2)),
    return1y: parseFloat(( (Math.random() - 0.1) * 65 * mult ).toFixed(2)),
    high52w: parseFloat((currentPrice * (1.1 + Math.random() * 0.15)).toFixed(2)),
    low52w: parseFloat((currentPrice * (0.75 - Math.random() * 0.1)).toFixed(2)),
  };
}

// Generate realistic candles matching Nifty past days TradingView pattern exactly
export function generateNiftyRealCandles(count: number, timeframe: string = "1d"): Candle[] {
  const candles: Candle[] = [];
  const now = new Date();
  
  // Define key coordinates mapped to [0, 1] range of the chart
  const points = [
    { x: 0.0, y: 24100 },
    { x: 0.08, y: 24020 },
    { x: 0.14, y: 23940 },
    { x: 0.22, y: 24220 },
    { x: 0.28, y: 24200 },
    { x: 0.35, y: 24320 },
    { x: 0.36, y: 24070 }, // sharp gap down
    { x: 0.42, y: 24050 },
    { x: 0.50, y: 24260 },
    { x: 0.54, y: 24280 },
    { x: 0.57, y: 23920 }, // massive crash sell-off
    { x: 0.64, y: 24200 },
    { x: 0.72, y: 24370 }, // absolute peak
    { x: 0.85, y: 24050 }, // descending channel bottom
    { x: 0.92, y: 24070 },
    { x: 1.0, y: 24180.50 } // final current close
  ];

  const getBasePrice = (t: number): number => {
    if (t <= 0) return points[0].y;
    if (t >= 1) return points[points.length - 1].y;
    for (let i = 0; i < points.length - 1; i++) {
      const p1 = points[i];
      const p2 = points[i + 1];
      if (t >= p1.x && t <= p2.x) {
        const factor = (t - p1.x) / (p2.x - p1.x);
        return p1.y + (p2.y - p1.y) * factor;
      }
    }
    return 24180.50;
  };

  let prevClose = 24100;

  for (let i = count; i >= 0; i--) {
    const t = (count - i) / count;
    const basePrice = getBasePrice(t);
    
    // Add micro fluctuations
    const noise = (Math.random() - 0.5) * 12;
    let close = basePrice + noise;
    
    // Smooth the final close to be exactly 24180.50 on the last index
    if (i === 0) {
      close = 24180.50;
    }
    
    let open = prevClose;
    // Handle gap downs manually at specific positions to make it look realistic
    if (t >= 0.35 && t <= 0.37) {
      open = close + (Math.random() - 0.2) * 15;
    } else if (t >= 0.55 && t <= 0.58) {
      open = close + (Math.random() - 0.1) * 35;
    }
    
    // Add wicks
    const high = Math.max(open, close) + Math.random() * 18 + 2;
    const low = Math.min(open, close) - Math.random() * 18 - 2;
    
    prevClose = close;

    // Format date/time based on timeframe
    let timeString: string;
    const date = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
    
    if (timeframe === "1m") {
      const candleTime = new Date(now.getTime() - i * 60 * 1000);
      timeString = candleTime.toTimeString().split(" ")[0].slice(0, 5);
    } else if (timeframe === "5m") {
      const candleTime = new Date(now.getTime() - i * 5 * 60 * 1000);
      timeString = candleTime.toTimeString().split(" ")[0].slice(0, 5);
    } else if (timeframe === "15m") {
      const candleTime = new Date(now.getTime() - i * 15 * 60 * 1000);
      timeString = candleTime.toTimeString().split(" ")[0].slice(0, 5);
    } else if (timeframe === "1h") {
      const candleTime = new Date(now.getTime() - i * 60 * 60 * 1000);
      timeString = candleTime.toLocaleString("en-US", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit", hour12: false });
    } else if (timeframe === "4h") {
      const candleTime = new Date(now.getTime() - i * 4 * 60 * 60 * 1000);
      timeString = candleTime.toLocaleString("en-US", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit", hour12: false });
    } else if (timeframe === "1w") {
      const candleTime = new Date(now.getTime() - i * 7 * 24 * 60 * 60 * 1000);
      timeString = candleTime.toISOString().split("T")[0];
    } else if (timeframe === "1M") {
      const candleTime = new Date(now.getTime() - i * 30 * 24 * 60 * 60 * 1000);
      timeString = candleTime.toLocaleString("en-US", { year: "numeric", month: "short" });
    } else {
      timeString = date.toISOString().split("T")[0];
    }

    candles.push({
      time: timeString,
      open: parseFloat(open.toFixed(2)),
      high: parseFloat(high.toFixed(2)),
      low: parseFloat(low.toFixed(2)),
      close: parseFloat(close.toFixed(2)),
      volume: Math.floor(Math.random() * 300000) + 100000
    });
  }
  
  return candles;
}

const RAW_ASSETS: any[] = [
  {
    symbol: "NIFTY",
    name: "Nifty 50 Index",
    category: "index",
    price: 24180.50,
    change: 124.25,
    changePercent: 0.52,
    volume: 345000000,
    high: 24225.10,
    low: 24082.40,
    candles: generateNiftyRealCandles(80, "1d"),
    optionChain: generateOptionChain(24180.50, 50),
    balanceSheet: generateBalanceSheet("NIFTY", 450),
    performance: generatePerformance("NIFTY", "up", 24180.50),
  },
  {
    symbol: "BANKNIFTY",
    name: "Nifty Bank Index",
    category: "index",
    price: 52380.00,
    change: 235.80,
    changePercent: 0.45,
    volume: 185000000,
    high: 52512.00,
    low: 52210.00,
    candles: generateCandles(52380.00, 50, "up"),
    optionChain: generateOptionChain(52380.00, 100),
    balanceSheet: generateBalanceSheet("BANKNIFTY", 820),
    performance: generatePerformance("BANKNIFTY", "up", 52380.00),
  },
  {
    symbol: "BTC",
    name: "Bitcoin / USD",
    category: "crypto",
    price: 96450.00,
    change: 1420.50,
    changePercent: 1.49,
    volume: 1240000,
    high: 97180.00,
    low: 95820.00,
    candles: generateCandles(96450.00, 50, "up"),
    optionChain: generateOptionChain(96450.00, 1000),
    balanceSheet: generateBalanceSheet("BTC", 125),
    performance: generatePerformance("BTC", "up", 96450.00),
  },
  {
    symbol: "GOLD",
    name: "MCX Gold Futures (₹/10g)",
    category: "commodity",
    price: 72450.00,
    change: -120.00,
    changePercent: -0.17,
    volume: 154000,
    high: 72750.00,
    low: 72310.00,
    candles: generateCandles(72450.00, 50, "volatile"),
    optionChain: generateOptionChain(72450.00, 100),
    balanceSheet: generateBalanceSheet("GOLD", 3500),
    performance: generatePerformance("GOLD", "volatile", 72450.00),
  },
  {
    symbol: "SILVER",
    name: "MCX Silver (₹/kg)",
    category: "commodity",
    price: 89200.00,
    change: 410.00,
    changePercent: 0.46,
    volume: 220000,
    high: 89650.00,
    low: 88820.00,
    candles: generateCandles(89200.00, 50, "up"),
    optionChain: generateOptionChain(89200.00, 500),
    balanceSheet: generateBalanceSheet("SILVER", 850),
    performance: generatePerformance("SILVER", "up", 89200.00),
  },
  {
    symbol: "CRUDEOIL",
    name: "MCX Crude Oil (₹/bbl)",
    category: "commodity",
    price: 6280.00,
    change: -35.00,
    changePercent: -0.55,
    volume: 245000,
    high: 6340.00,
    low: 6220.00,
    candles: generateCandles(6280.00, 50, "volatile"),
    optionChain: generateOptionChain(6280.00, 100),
    balanceSheet: generateBalanceSheet("CRUDEOIL", 6200),
    performance: generatePerformance("CRUDEOIL", "volatile", 6280.00),
  },
  {
    symbol: "BRENT",
    name: "Brent Crude Oil ($/bbl)",
    category: "commodity",
    price: 82.40,
    change: 0.65,
    changePercent: 0.79,
    volume: 185000,
    high: 83.10,
    low: 81.80,
    candles: generateCandles(82.40, 50, "up"),
    optionChain: generateOptionChain(82.40, 1),
    balanceSheet: generateBalanceSheet("BRENT", 250),
    performance: generatePerformance("BRENT", "up", 82.40),
  },
  // Indian Stocks
  {
    symbol: "RELIANCE",
    name: "Reliance Industries Ltd.",
    category: "stock",
    price: 1302.50,
    change: 15.40,
    changePercent: 1.15,
    volume: 5800000,
    high: 1315.00,
    low: 1295.00,
    candles: generateCandles(1302.50, 50, "up"),
    optionChain: generateOptionChain(1302.50, 20),
    balanceSheet: generateBalanceSheet("RELIANCE", 1800),
    performance: generatePerformance("RELIANCE", "up", 1302.50),
  },
  {
    symbol: "TCS",
    name: "Tata Consultancy Services Ltd.",
    category: "stock",
    price: 4180.00,
    change: 45.80,
    changePercent: 1.11,
    volume: 1850000,
    high: 4210.00,
    low: 4150.00,
    candles: generateCandles(4180.00, 50, "up"),
    optionChain: generateOptionChain(4180.00, 50),
    balanceSheet: generateBalanceSheet("TCS", 950),
    performance: generatePerformance("TCS", "up", 4180.00),
  },
  {
    symbol: "HDFCBANK",
    name: "HDFC Bank Ltd.",
    category: "stock",
    price: 1720.00,
    change: 12.40,
    changePercent: 0.73,
    volume: 12400000,
    high: 1732.00,
    low: 1711.00,
    candles: generateCandles(1720.00, 50, "up"),
    optionChain: generateOptionChain(1720.00, 10),
    balanceSheet: generateBalanceSheet("HDFCBANK", 1450),
    performance: generatePerformance("HDFCBANK", "up", 1720.00),
  },
  {
    symbol: "INFY",
    name: "Infosys Ltd.",
    category: "stock",
    price: 1865.00,
    change: -14.20,
    changePercent: -0.75,
    volume: 3800000,
    high: 1885.00,
    low: 1855.00,
    candles: generateCandles(1865.00, 50, "volatile"),
    optionChain: generateOptionChain(1865.00, 10),
    balanceSheet: generateBalanceSheet("INFY", 620),
    performance: generatePerformance("INFY", "volatile", 1865.00),
  },
  {
    symbol: "BHARTIARTL",
    name: "Bharti Airtel Ltd.",
    category: "stock",
    price: 1425.00,
    change: 11.25,
    changePercent: 0.80,
    volume: 8500000,
    high: 1438.00,
    low: 1414.00,
    candles: generateCandles(1425.00, 50, "up"),
    optionChain: generateOptionChain(1425.00, 20),
    balanceSheet: generateBalanceSheet("BHARTIARTL", 1100),
    performance: generatePerformance("BHARTIARTL", "up", 1425.00),
  },
  {
    symbol: "SBIN",
    name: "State Bank of India",
    category: "stock",
    price: 825.00,
    change: 4.60,
    changePercent: 0.56,
    volume: 11500000,
    high: 831.00,
    low: 819.00,
    candles: generateCandles(825.00, 50, "up"),
    optionChain: generateOptionChain(825.00, 10),
    balanceSheet: generateBalanceSheet("SBIN", 1350),
    performance: generatePerformance("SBIN", "up", 825.00),
  },
  {
    symbol: "TATAMOTORS",
    name: "Tata Motors Ltd.",
    category: "stock",
    price: 975.00,
    change: 11.10,
    changePercent: 1.15,
    volume: 9200000,
    high: 981.00,
    low: 963.20,
    candles: generateCandles(975.00, 50, "up"),
    optionChain: generateOptionChain(975.00, 10),
    balanceSheet: generateBalanceSheet("TATAMOTORS", 850),
    performance: generatePerformance("TATAMOTORS", "up", 975.00),
  }
];

export const INITIAL_ASSETS: StockAsset[] = RAW_ASSETS.map(asset => {
  const trend = asset.changePercent >= 0 ? "up" : "down";
  if (asset.symbol === "NIFTY") {
    return {
      ...asset,
      candles1m: generateNiftyRealCandles(80, "1m"),
      candles5m: generateNiftyRealCandles(60, "5m"),
      candles15m: generateNiftyRealCandles(60, "15m"),
      candles1h: generateNiftyRealCandles(50, "1h"),
      candles4h: generateNiftyRealCandles(50, "4h"),
      candles1d: asset.candles,
      candles1w: generateNiftyRealCandles(40, "1w"),
      candles1M: generateNiftyRealCandles(30, "1M"),
      history5y: generateHistory5y(asset.price, "volatile"),
    };
  }
  return {
    ...asset,
    candles1m: generateCandlesForTimeframe(asset.price, 80, "volatile", "1m"),
    candles5m: generateCandlesForTimeframe(asset.price, 60, "volatile", "5m"),
    candles15m: generateCandlesForTimeframe(asset.price, 60, "volatile", "15m"),
    candles1h: generateCandlesForTimeframe(asset.price, 50, "volatile", "1h"),
    candles4h: generateCandlesForTimeframe(asset.price, 50, "volatile", "4h"),
    candles1d: asset.candles,
    candles1w: generateCandlesForTimeframe(asset.price, 40, trend, "1w"),
    candles1M: generateCandlesForTimeframe(asset.price, 30, trend, "1M"),
    history5y: generateHistory5y(asset.price, trend),
  };
});

/**
 * Checks if the given asset is an Indian stock/index subject to NSE/BSE trading hours.
 */
export function isIndianAsset(symbol: string): boolean {
  const globalAssets = ["BTC", "GOLD", "SILVER", "CRUDEOIL", "BRENT"];
  return !globalAssets.includes(symbol.toUpperCase());
}

/**
 * Calculates current time in Indian Standard Time (IST) and returns detailed market status.
 */
export function getIndianMarketStatus(): {
  isMarketOpen: boolean;
  istDateString: string;
  istTimeString: string;
  dayName: string;
} {
  const now = new Date();
  
  // Calculate IST (UTC + 5:30)
  const utc = now.getTime() + now.getTimezoneOffset() * 60000;
  const istDate = new Date(utc + 3600000 * 5.5);
  
  const day = istDate.getDay(); // 0 = Sun, 1 = Mon, ..., 6 = Sat
  const hours = istDate.getHours();
  const minutes = istDate.getMinutes();
  
  // Weekend check
  const isWeekend = day === 0 || day === 6;
  
  // Hours check: 09:15 to 15:30 (3:30 PM)
  const totalMinutes = hours * 60 + minutes;
  const openMinutes = 9 * 60 + 15;
  const closeMinutes = 15 * 60 + 30;
  
  const isTimeInMarketHours = totalMinutes >= openMinutes && totalMinutes <= closeMinutes;
  const isMarketOpen = !isWeekend && isTimeInMarketHours;
  
  const dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const dayName = dayNames[day];
  
  const pad = (n: number) => String(n).padStart(2, "0");
  const istTimeString = `${pad(hours)}:${pad(minutes)}`;
  const istDateString = `${istDate.getFullYear()}-${pad(istDate.getMonth() + 1)}-${pad(istDate.getDate())}`;
  
  return {
    isMarketOpen,
    istDateString,
    istTimeString,
    dayName
  };
}


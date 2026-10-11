import { TickData, DepthUpdate, KlineData } from './BinanceWSManager';

export interface TradeSignal {
  symbol: string;
  type: 'BUY' | 'SELL';
  price: number;
  timestamp: number;
  reason: string;
}

export class HighFrequencyScalpingStrategy {
  private symbol: string;
  
  // State for VWAP
  private cumulativePriceVolume: number = 0;
  private cumulativeVolume: number = 0;
  private currentVwap: number = 0;

  // State for RSI (14 period)
  private klines: number[] = []; // store close prices
  private rsiPeriod: number = 14;
  private currentRsi: number = 50;

  // State for MACD (12, 26, 9)
  private ema12: number = 0;
  private ema26: number = 0;
  private macdLine: number = 0;
  private signalLine: number = 0;
  private macdHistogram: number = 0;

  // State for Bollinger Bands (20, 2)
  private bbPeriod: number = 20;
  private upperBand: number = 0;
  private lowerBand: number = 0;
  private middleBand: number = 0;

  // State for Volume Spike
  private volumes: number[] = [];
  private avgVolume: number = 0;

  // State for Order Book Imbalance
  private bidVolume: number = 0;
  private askVolume: number = 0;
  private imbalanceRatio: number = 0.5; // 0.5 means perfectly balanced (50/50)

  // Signal state to prevent spamming
  private lastSignalTime: number = 0;
  private minTimeBetweenSignals: number = 60000; // 1 minute cooldown

  constructor(symbol: string) {
    this.symbol = symbol;
  }

  /**
   * Evaluates order book imbalance on every depth update (e.g., every 100ms)
   */
  public onDepthUpdate(depth: DepthUpdate): void {
    if (depth.symbol !== this.symbol) return;
    
    // Calculate total liquidity on the bid and ask sides
    // Sum of (price * quantity) for all price levels in the payload
    this.bidVolume = depth.bids.reduce((sum, [price, qty]) => sum + (price * qty), 0);
    this.askVolume = depth.asks.reduce((sum, [price, qty]) => sum + (price * qty), 0);
    
    const totalVolume = this.bidVolume + this.askVolume;
    this.imbalanceRatio = totalVolume > 0 ? this.bidVolume / totalVolume : 0.5;
  }

  /**
   * Processes 1-minute candlestick data to update RSI, VWAP, and volume averages
   */
  public onKlineUpdate(kline: KlineData): void {
    if (kline.symbol !== this.symbol) return;
    
    if (kline.isFinal) {
      // 1. Update RSI sliding window
      this.klines.push(kline.close);
      if (this.klines.length > 50) {
        this.klines.shift();
      }
      this.currentRsi = this.calculateRSI();
      this.calculateMACD(kline.close);
      this.calculateBollingerBands();

      // 2. Update Volume tracking for spikes
      this.volumes.push(kline.volume);
      if (this.volumes.length > 20) { // Keep last 20 periods to establish a baseline
        this.volumes.shift();
      }
      this.avgVolume = this.volumes.reduce((a, b) => a + b, 0) / this.volumes.length;
      
      // 3. Update VWAP (Volume Weighted Average Price)
      const typicalPrice = (kline.high + kline.low + kline.close) / 3;
      this.cumulativePriceVolume += typicalPrice * kline.volume;
      this.cumulativeVolume += kline.volume;
      this.currentVwap = this.cumulativePriceVolume / this.cumulativeVolume;
      
      // Prevent stale VWAP memory by decaying the accumulators periodically (e.g. end of session logic)
      if (this.cumulativeVolume > 1_000_000) {
        this.cumulativePriceVolume *= 0.5;
        this.cumulativeVolume *= 0.5;
      }
    }
  }

  /**
   * Called on every live trade tick to evaluate multi-factor entry logic
   */
  public onTick(tick: TickData): TradeSignal | null {
    if (tick.symbol !== this.symbol) return null;
    
    // Wait for indicators to warm up
    if (this.klines.length < this.bbPeriod) return null;
    
    /* === MULTI-FACTOR EVALUATION === */
    
    // 1. Momentum (RSI)
    const isOversoldBounce = this.currentRsi < 30; // Price oversold, potential bounce upward
    const isOverboughtReject = this.currentRsi > 70; // Price overbought, potential rejection downward
    
    // 2. Volume/Trend (VWAP + Volume Spike)
    // We check if the current price is strictly crossing the VWAP bounds
    const priceCrossesVWAPUp = tick.price > this.currentVwap && (tick.price * 0.9995) < this.currentVwap; 
    const priceCrossesVWAPDown = tick.price < this.currentVwap && (tick.price * 1.0005) > this.currentVwap; 
    
    const lastVolume = this.volumes[this.volumes.length - 1] || 0;
    const isVolumeSpike = lastVolume > (this.avgVolume * 2); // Sudden spike: 200% of average volume
    
    // 3. Order Book Imbalance (70% threshold)
    const isBullishImbalance = this.imbalanceRatio > 0.70; // 70% buys vs 30% sells
    const isBearishImbalance = this.imbalanceRatio < 0.30; // 30% buys vs 70% sells

    // 4. MACD (Momentum cross)
    const isMacdBullish = this.macdHistogram > 0;
    const isMacdBearish = this.macdHistogram < 0;

    // 5. Bollinger Bands (Mean Reversion)
    // For a long scalp, price should be in the lower half of the Bollinger Bands (undervalued relative to SMA20)
    const isBbBullish = tick.price < this.middleBand;
    const isBbBearish = tick.price > this.middleBand;
    
    // Prevent signal spamming
    const canSignal = (tick.timestamp - this.lastSignalTime) > this.minTimeBetweenSignals;
    if (!canSignal) return null;

    /* === CONCURRENCY LOGIC === */
    
    // Evaluate LONG (BUY) Signal
    if (isOversoldBounce && priceCrossesVWAPUp && isVolumeSpike && isBullishImbalance && isMacdBullish && isBbBullish) {
      this.lastSignalTime = tick.timestamp;
      return {
        symbol: this.symbol,
        type: 'BUY',
        price: tick.price,
        timestamp: tick.timestamp,
        reason: `[BUY] RSI ${this.currentRsi.toFixed(1)} < 30, VWAP Upward Cross, Volume Spike (${(lastVolume/this.avgVolume).toFixed(1)}x avg), Book Imbalance: ${(this.imbalanceRatio * 100).toFixed(0)}% Bids, MACD Bullish, BB Undervalued`
      };
    }
    
    // Evaluate SHORT (SELL) Signal
    if (isOverboughtReject && priceCrossesVWAPDown && isVolumeSpike && isBearishImbalance && isMacdBearish && isBbBearish) {
      this.lastSignalTime = tick.timestamp;
      return {
        symbol: this.symbol,
        type: 'SELL',
        price: tick.price,
        timestamp: tick.timestamp,
        reason: `[SELL] RSI ${this.currentRsi.toFixed(1)} > 70, VWAP Downward Cross, Volume Spike (${(lastVolume/this.avgVolume).toFixed(1)}x avg), Book Imbalance: ${(100 - (this.imbalanceRatio * 100)).toFixed(0)}% Asks, MACD Bearish, BB Overvalued`
      };
    }

    return null;
  }

  /**
   * Internal Simple RSI Calculation (14-period)
   */
  private calculateRSI(): number {
    if (this.klines.length < this.rsiPeriod + 1) return 50;

    const slice = this.klines.slice(-(this.rsiPeriod + 1));
    let gains = 0;
    let losses = 0;

    for (let i = 1; i <= this.rsiPeriod; i++) {
      const diff = slice[i] - slice[i - 1];
      if (diff >= 0) {
        gains += diff;
      } else {
        losses -= diff; // Keep losses positive
      }
    }

    const avgGain = gains / this.rsiPeriod;
    const avgLoss = losses / this.rsiPeriod;

    if (avgLoss === 0) return 100; // Only gains
    
    const rs = avgGain / avgLoss;
    return 100 - (100 / (1 + rs));
  }

  /**
   * Calculates MACD (12, 26, 9)
   */
  private calculateMACD(closePrice: number): void {
    if (this.klines.length === 1) {
      this.ema12 = closePrice;
      this.ema26 = closePrice;
      this.macdLine = 0;
      this.signalLine = 0;
      this.macdHistogram = 0;
      return;
    }

    const multiplier12 = 2 / (12 + 1);
    const multiplier26 = 2 / (26 + 1);
    const multiplier9 = 2 / (9 + 1);

    this.ema12 = (closePrice - this.ema12) * multiplier12 + this.ema12 * (1 - multiplier12);
    this.ema26 = (closePrice - this.ema26) * multiplier26 + this.ema26 * (1 - multiplier26);
    
    this.macdLine = this.ema12 - this.ema26;
    this.signalLine = (this.macdLine - this.signalLine) * multiplier9 + this.signalLine * (1 - multiplier9);
    this.macdHistogram = this.macdLine - this.signalLine;
  }

  /**
   * Calculates Bollinger Bands (20, 2)
   */
  private calculateBollingerBands(): void {
    if (this.klines.length < this.bbPeriod) return;
    
    const slice = this.klines.slice(-this.bbPeriod);
    const sum = slice.reduce((a, b) => a + b, 0);
    this.middleBand = sum / this.bbPeriod;

    let varianceSum = 0;
    for (let i = 0; i < this.bbPeriod; i++) {
      varianceSum += Math.pow(slice[i] - this.middleBand, 2);
    }
    const stdDev = Math.sqrt(varianceSum / this.bbPeriod);

    this.upperBand = this.middleBand + (stdDev * 2);
    this.lowerBand = this.middleBand - (stdDev * 2);
  }
}

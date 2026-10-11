import { TradeSignal } from './ScalpingStrategy';
import { DepthUpdate, TickData } from './BinanceWSManager';

export interface ExchangeOrder {
  orderId: string;
  symbol: string;
  side: 'BUY' | 'SELL';
  type: 'MARKET' | 'LIMIT' | 'STOP_MARKET';
  price?: number;
  stopPrice?: number;
  quantity: number;
  status: 'NEW' | 'FILLED' | 'CANCELED' | 'REJECTED';
  timestamp: number;
}

interface ActiveTrade {
  tradeId: string;
  symbol: string;
  side: 'BUY' | 'SELL'; // The side of our position (BUY = Long, SELL = Short)
  entryPrice: number;
  quantity: number;
  hardStopLossPrice: number;
  trailingStopPrice: number;
  highestPriceReached: number;
  lowestPriceReached: number;
  startTime: number;
  killSwitchTimeout: NodeJS.Timeout;
}

export class ExecutionEngine {
  private activeTrades: Map<string, ActiveTrade> = new Map();
  
  // Risk Parameters
  private readonly MAX_SLIPPAGE_PERCENT = 0.0005; // 0.05% max spread/slippage tolerance
  private readonly HARD_SL_PERCENT = 0.02; // 2% hard stop loss
  private readonly TRAILING_STOP_ACTIVATION_PERCENT = 0.005; // 0.5% profit to activate trailing
  private readonly TRAILING_STOP_DISTANCE_PERCENT = 0.003; // 0.3% trailing distance
  private readonly MAX_TRADE_DURATION_MS = 10 * 60 * 1000; // 10 minutes kill switch
  
  // Position Sizing
  private readonly LEVERAGE = 10;
  private readonly ALLOCATED_CAPITAL = 1000; // Total capital to risk per trade (base currency)

  // Dependencies
  // In a real app, this would be the Binance/Bybit REST/WS API client
  private exchangeApi: any; 

  constructor(exchangeApi: any = null) {
    this.exchangeApi = exchangeApi;
  }

  /**
   * Processes a trade signal from the strategy engine.
   * Enforces slippage protection before entry.
   */
  public async executeSignal(signal: TradeSignal, currentDepth: DepthUpdate): Promise<void> {
    if (this.activeTrades.has(signal.symbol)) {
      console.log(`[Execution] Trade already active for ${signal.symbol}. Ignoring signal.`);
      return;
    }

    // 1. Slippage Protection (Check Spread)
    if (!currentDepth || currentDepth.bids.length === 0 || currentDepth.asks.length === 0) {
      console.warn(`[Execution] Incomplete order book depth for ${signal.symbol}. Aborting.`);
      return;
    }

    const bestBid = currentDepth.bids[0][0];
    const bestAsk = currentDepth.asks[0][0];
    const spread = (bestAsk - bestBid) / bestBid;

    if (spread > this.MAX_SLIPPAGE_PERCENT) {
      console.warn(`[Execution] Spread too wide (${(spread * 100).toFixed(3)}%) for ${signal.symbol}. Max allowed is ${(this.MAX_SLIPPAGE_PERCENT * 100).toFixed(3)}%. Aborting.`);
      return;
    }

    const entryPrice = signal.type === 'BUY' ? bestAsk : bestBid; // We cross the spread to enter via Market Order
    
    // Calculate Quantity (using leverage)
    const positionSize = this.ALLOCATED_CAPITAL * this.LEVERAGE;
    const quantity = positionSize / entryPrice;

    // Calculate Hard Stop Loss
    const stopLossPrice = signal.type === 'BUY' 
      ? entryPrice * (1 - (this.HARD_SL_PERCENT / this.LEVERAGE)) // Adjust SL for leverage
      : entryPrice * (1 + (this.HARD_SL_PERCENT / this.LEVERAGE));

    try {
      console.log(`[Execution] Sending Market ${signal.type} Order for ${signal.symbol} @ ~${entryPrice.toFixed(4)}`);
      
      // 2. Immediate Server-Side Orders: Send Market Entry & Stop Loss concurrently
      // (Mocking the exchange API call)
      const [entryOrder, slOrder] = await this.mockPlaceBracketOrder(
        signal.symbol,
        signal.type,
        quantity,
        stopLossPrice
      );

      if (entryOrder.status === 'FILLED') {
        const actualEntryPrice = entryOrder.price || entryPrice;
        
        // 3. Initialize Active Trade State
        const tradeId = Math.random().toString(36).substring(7);
        const killSwitchTimeout = setTimeout(() => {
          this.executeKillSwitch(tradeId, signal.symbol);
        }, this.MAX_TRADE_DURATION_MS);

        const activeTrade: ActiveTrade = {
          tradeId,
          symbol: signal.symbol,
          side: signal.type,
          entryPrice: actualEntryPrice,
          quantity: quantity,
          hardStopLossPrice: stopLossPrice,
          trailingStopPrice: stopLossPrice, // Initial trailing stop is the hard stop
          highestPriceReached: actualEntryPrice,
          lowestPriceReached: actualEntryPrice,
          startTime: Date.now(),
          killSwitchTimeout
        };

        this.activeTrades.set(signal.symbol, activeTrade);
        console.log(`[Execution] Trade Active: ${signal.symbol} ${signal.type}. Entry: ${actualEntryPrice.toFixed(4)}, SL: ${stopLossPrice.toFixed(4)}`);
      }

    } catch (error) {
      console.error(`[Execution] Failed to execute bracket order for ${signal.symbol}:`, error);
    }
  }

  /**
   * Evaluates the trailing stop logic on every tick.
   */
  public onTick(tick: TickData): void {
    const trade = this.activeTrades.get(tick.symbol);
    if (!trade) return;

    let triggerExit = false;
    let exitReason = '';

    if (trade.side === 'BUY') {
      // Update highest price
      if (tick.price > trade.highestPriceReached) {
        trade.highestPriceReached = tick.price;
        
        // Calculate dynamic trailing stop
        const profitPercent = (trade.highestPriceReached - trade.entryPrice) / trade.entryPrice;
        
        if (profitPercent >= (this.TRAILING_STOP_ACTIVATION_PERCENT / this.LEVERAGE)) {
          const newTrailingStop = trade.highestPriceReached * (1 - (this.TRAILING_STOP_DISTANCE_PERCENT / this.LEVERAGE));
          if (newTrailingStop > trade.trailingStopPrice) {
            trade.trailingStopPrice = newTrailingStop;
            console.log(`[Execution] Trailing Stop moved UP to ${trade.trailingStopPrice.toFixed(4)} for ${trade.symbol}`);
            // In a real system, you would update the exchange Stop-Loss order here
            // this.mockUpdateStopLossOrder(trade.symbol, trade.trailingStopPrice);
          }
        }
      }

      // Check if price hits trailing stop
      if (tick.price <= trade.trailingStopPrice) {
        triggerExit = true;
        exitReason = 'Trailing Stop Hit';
      }

    } else if (trade.side === 'SELL') {
      // Update lowest price
      if (tick.price < trade.lowestPriceReached) {
        trade.lowestPriceReached = tick.price;
        
        // Calculate dynamic trailing stop
        const profitPercent = (trade.entryPrice - trade.lowestPriceReached) / trade.entryPrice;
        
        if (profitPercent >= (this.TRAILING_STOP_ACTIVATION_PERCENT / this.LEVERAGE)) {
          const newTrailingStop = trade.lowestPriceReached * (1 + (this.TRAILING_STOP_DISTANCE_PERCENT / this.LEVERAGE));
          if (newTrailingStop < trade.trailingStopPrice) {
            trade.trailingStopPrice = newTrailingStop;
            console.log(`[Execution] Trailing Stop moved DOWN to ${trade.trailingStopPrice.toFixed(4)} for ${trade.symbol}`);
            // this.mockUpdateStopLossOrder(trade.symbol, trade.trailingStopPrice);
          }
        }
      }

      // Check if price hits trailing stop
      if (tick.price >= trade.trailingStopPrice) {
        triggerExit = true;
        exitReason = 'Trailing Stop Hit';
      }
    }

    if (triggerExit) {
      this.closePosition(trade.symbol, exitReason);
    }
  }

  /**
   * 4. Time-Based Kill Switch
   * Executes a market close order if the trade duration exceeds the max allowed time.
   */
  private executeKillSwitch(tradeId: string, symbol: string): void {
    const trade = this.activeTrades.get(symbol);
    if (trade && trade.tradeId === tradeId) {
      console.log(`[Execution] ⏰ 10-Minute Kill Switch Activated for ${symbol}. Forcing market close.`);
      this.closePosition(symbol, 'Time Kill Switch');
    }
  }

  /**
   * Closes the active position via Market Order.
   */
  private async closePosition(symbol: string, reason: string): Promise<void> {
    const trade = this.activeTrades.get(symbol);
    if (!trade) return;

    // Clear the timeout to prevent memory leaks
    clearTimeout(trade.killSwitchTimeout);
    
    // Remove from active trades immediately to prevent double execution
    this.activeTrades.delete(symbol);

    const closeSide = trade.side === 'BUY' ? 'SELL' : 'BUY';

    try {
      console.log(`[Execution] Closing Position: ${symbol} (${reason}) via Market ${closeSide}.`);
      
      // Mocking exchange API call to close position
      const closeOrder = await this.mockPlaceMarketOrder(symbol, closeSide, trade.quantity);
      
      if (closeOrder.status === 'FILLED') {
        const exitPrice = closeOrder.price || trade.entryPrice; // Mocking exit price
        const pnl = trade.side === 'BUY' 
          ? (exitPrice - trade.entryPrice) * trade.quantity
          : (trade.entryPrice - exitPrice) * trade.quantity;
        
        console.log(`[Execution] ✅ Position Closed: ${symbol}. PnL: $${pnl.toFixed(2)} (${reason})`);
      }

    } catch (error) {
      console.error(`[Execution] Failed to close position for ${symbol}:`, error);
      // In a real system, implement retry logic or alert admin
    }
  }

  // ==========================================
  // Mock API Methods for Demonstration
  // ==========================================

  private async mockPlaceBracketOrder(symbol: string, side: 'BUY'|'SELL', quantity: number, stopPrice: number): Promise<[ExchangeOrder, ExchangeOrder]> {
    // Simulate network latency
    await new Promise(resolve => setTimeout(resolve, 50));
    
    const entryOrder: ExchangeOrder = {
      orderId: 'entry_' + Date.now(),
      symbol,
      side,
      type: 'MARKET',
      quantity,
      price: 50000, // mock price
      status: 'FILLED',
      timestamp: Date.now()
    };

    const oppositeSide = side === 'BUY' ? 'SELL' : 'BUY';
    const slOrder: ExchangeOrder = {
      orderId: 'sl_' + Date.now(),
      symbol,
      side: oppositeSide,
      type: 'STOP_MARKET',
      quantity,
      stopPrice,
      status: 'NEW',
      timestamp: Date.now()
    };

    return [entryOrder, slOrder];
  }

  private async mockPlaceMarketOrder(symbol: string, side: 'BUY'|'SELL', quantity: number): Promise<ExchangeOrder> {
    await new Promise(resolve => setTimeout(resolve, 50));
    
    return {
      orderId: 'close_' + Date.now(),
      symbol,
      side,
      type: 'MARKET',
      quantity,
      price: 50100, // mock exit price
      status: 'FILLED',
      timestamp: Date.now()
    };
  }
}

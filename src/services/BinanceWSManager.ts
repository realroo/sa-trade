import WebSocket from 'ws';
import { EventEmitter } from 'events';

// Define strict event types for the trading engine
export interface TickData {
  symbol: string;
  price: number;
  quantity: number;
  timestamp: number;
}

export interface DepthUpdate {
  symbol: string;
  bids: [number, number][]; // [price, quantity]
  asks: [number, number][];
  timestamp: number;
}

export interface KlineData {
  symbol: string;
  interval: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
  isFinal: boolean;
  timestamp: number;
}

interface BinanceWSManagerEvents {
  tick: (data: TickData) => void;
  depth: (data: DepthUpdate) => void;
  kline: (data: KlineData) => void;
  connected: () => void;
  disconnected: () => void;
  error: (error: Error) => void;
}

export declare interface BinanceWSManager {
  on<U extends keyof BinanceWSManagerEvents>(event: U, listener: BinanceWSManagerEvents[U]): this;
  emit<U extends keyof BinanceWSManagerEvents>(event: U, ...args: Parameters<BinanceWSManagerEvents[U]>): boolean;
}

export class BinanceWSManager extends EventEmitter {
  private ws: WebSocket | null = null;
  private readonly baseUrl = 'wss://stream.binance.com:9443/ws';
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 10;
  private reconnectDelayMs = 1000; // Exponential backoff base
  private pingInterval: NodeJS.Timeout | null = null;
  private pongTimeout: NodeJS.Timeout | null = null;
  private activeStreams: Set<string> = new Set();
  
  // To keep track of intentional disconnects
  private isIntentionalDisconnect = false;

  constructor() {
    super();
    // Increase max listeners for heavy event-driven architecture
    this.setMaxListeners(50);
  }

  public connect(): void {
    if (this.ws && (this.ws.readyState === WebSocket.OPEN || this.ws.readyState === WebSocket.CONNECTING)) {
      return;
    }

    this.isIntentionalDisconnect = false;
    // Connect to a single endpoint, streams are added dynamically
    this.ws = new WebSocket(this.baseUrl);

    this.ws.on('open', this.handleOpen.bind(this));
    this.ws.on('message', this.handleMessage.bind(this));
    this.ws.on('close', this.handleClose.bind(this));
    this.ws.on('error', this.handleError.bind(this));
    this.ws.on('pong', this.handlePong.bind(this));
  }

  public disconnect(): void {
    this.isIntentionalDisconnect = true;
    this.clearHeartbeat();
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
  }

  /**
   * Subscribe to multiple streams efficiently.
   * Binance supports max 1024 streams per connection.
   */
  public subscribe(symbol: string): void {
    const sym = symbol.toLowerCase();
    
    // Trade stream (tick-by-tick)
    const tradeStream = `${sym}@trade`;
    // Order book depth (100ms updates)
    const depthStream = `${sym}@depth@100ms`;
    // 1-minute kline
    const klineStream = `${sym}@kline_1m`;

    const streamsToAdd = [tradeStream, depthStream, klineStream].filter(s => !this.activeStreams.has(s));

    if (streamsToAdd.length === 0) return;

    streamsToAdd.forEach(s => this.activeStreams.add(s));

    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({
        method: 'SUBSCRIBE',
        params: streamsToAdd,
        id: Date.now()
      }));
    }
  }

  public unsubscribe(symbol: string): void {
    const sym = symbol.toLowerCase();
    
    const tradeStream = `${sym}@trade`;
    const depthStream = `${sym}@depth@100ms`;
    const klineStream = `${sym}@kline_1m`;

    const streamsToRemove = [tradeStream, depthStream, klineStream].filter(s => this.activeStreams.has(s));
    
    if (streamsToRemove.length === 0) return;

    streamsToRemove.forEach(s => this.activeStreams.delete(s));

    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({
        method: 'UNSUBSCRIBE',
        params: streamsToRemove,
        id: Date.now()
      }));
    }
  }

  private handleOpen(): void {
    this.reconnectAttempts = 0;
    this.setupHeartbeat();
    this.emit('connected');

    // Restore active subscriptions after reconnect
    if (this.activeStreams.size > 0) {
      const streams = Array.from(this.activeStreams);
      
      // Batch subscriptions in groups of 50 to respect Binance limits
      for (let i = 0; i < streams.length; i += 50) {
        const batch = streams.slice(i, i + 50);
        this.ws?.send(JSON.stringify({
          method: 'SUBSCRIBE',
          params: batch,
          id: Date.now() + i
        }));
      }
    }
  }

  private handleMessage(data: WebSocket.Data): void {
    try {
      // Zero-allocation fast parsing approach (for highly critical latency paths, use binary or custom parsers, but JSON is fine here)
      const payload = JSON.parse(data.toString());

      // Handle subscription responses
      if (payload.id && !payload.e) return;

      switch (payload.e) {
        case 'trade': // Tick data
          this.emit('tick', {
            symbol: payload.s,
            price: parseFloat(payload.p),
            quantity: parseFloat(payload.q),
            timestamp: payload.T
          });
          break;

        case 'depthUpdate': // Order Book Depth
          this.emit('depth', {
            symbol: payload.s,
            bids: payload.b.map((b: string[]) => [parseFloat(b[0]), parseFloat(b[1])]),
            asks: payload.a.map((a: string[]) => [parseFloat(a[0]), parseFloat(a[1])]),
            timestamp: payload.E
          });
          break;

        case 'kline': // 1m Candlestick Data
          const k = payload.k;
          this.emit('kline', {
            symbol: payload.s,
            interval: k.i,
            open: parseFloat(k.o),
            high: parseFloat(k.h),
            low: parseFloat(k.l),
            close: parseFloat(k.c),
            volume: parseFloat(k.v),
            isFinal: k.x,
            timestamp: k.T
          });
          break;
      }
    } catch (err) {
      // Ignore parse errors on ping/pong or irregular frames
      console.error('[BinanceWS] Failed to parse message', err);
    }
  }

  private handleClose(): void {
    this.clearHeartbeat();
    this.emit('disconnected');

    if (!this.isIntentionalDisconnect) {
      this.reconnect();
    }
  }

  private handleError(error: Error): void {
    this.emit('error', error);
  }

  private reconnect(): void {
    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      console.error('[BinanceWS] Max reconnect attempts reached.');
      return;
    }

    // Exponential backoff
    const delay = this.reconnectDelayMs * Math.pow(2, this.reconnectAttempts);
    this.reconnectAttempts++;

    console.log(`[BinanceWS] Reconnecting in ${delay}ms (Attempt ${this.reconnectAttempts})...`);
    
    setTimeout(() => {
      this.connect();
    }, delay);
  }

  // --- Ping/Pong Keep-Alive System ---

  private setupHeartbeat(): void {
    this.clearHeartbeat();
    
    // Binance disconnects if no pong is received after a ping. 
    // We can also proactively ping every 3 minutes (Binance limit is 5 mins for inactivity)
    this.pingInterval = setInterval(() => {
      if (this.ws && this.ws.readyState === WebSocket.OPEN) {
        this.ws.ping();
        
        // If we don't get a pong back within 10 seconds, assume connection is dead
        this.pongTimeout = setTimeout(() => {
          console.warn('[BinanceWS] Pong timeout, terminating connection...');
          this.ws?.terminate(); // This will trigger the 'close' event and auto-reconnect
        }, 10000);
      }
    }, 3 * 60 * 1000);
  }

  private handlePong(): void {
    if (this.pongTimeout) {
      clearTimeout(this.pongTimeout);
      this.pongTimeout = null;
    }
  }

  private clearHeartbeat(): void {
    if (this.pingInterval) clearInterval(this.pingInterval);
    if (this.pongTimeout) clearTimeout(this.pongTimeout);
    this.pingInterval = null;
    this.pongTimeout = null;
  }
}

export const binanceManager = new BinanceWSManager();

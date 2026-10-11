import { useEffect, useState } from 'react';

export interface WSTradingData {
  portfolioBalance: number;
  activeTradePnL: number;
  winRate: number;
  riskExposure: number;
  recentClosedTrades: any[];
}

export function useTradingEngineWS(url?: string) {
  const [data, setData] = useState<WSTradingData>({
    portfolioBalance: 5000000,
    activeTradePnL: 0,
    winRate: 65,
    riskExposure: 150000,
    recentClosedTrades: []
  });
  
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    // Simulate WebSocket connection
    const connectTimer = setTimeout(() => {
      setIsConnected(true);
      console.log('[TradingEngineWS] Connected to high-frequency stream');
    }, 500);

    let currentBalance = 5000000;

    // Simulate high-frequency portfolio updates
    const interval = setInterval(() => {
      const pnl = (Math.random() * 5000 - 2500);
      currentBalance += pnl * 0.1;

      setData(prev => ({
        ...prev,
        portfolioBalance: currentBalance,
        activeTradePnL: pnl,
        winRate: 65 + (Math.random() * 5 - 2.5),
        riskExposure: 150000 + (Math.random() * 50000)
      }));
    }, 1000);

    // Simulate occasional closed trades
    const tradeInterval = setInterval(() => {
      const isWin = Math.random() > 0.35;
      const trade = {
        id: 'ws_' + Date.now(),
        symbol: ['BTC/USDT', 'ETH/USDT', 'SOL/USDT'][Math.floor(Math.random() * 3)],
        type: Math.random() > 0.5 ? 'BUY' : 'SELL',
        time: new Date().toLocaleTimeString(),
        price: 50000 + Math.random() * 1000,
        exitPrice: 50000 + Math.random() * 1000,
        capitalUsed: 10000,
        quantity: 0.2,
        strategy: 'High-Frequency WS',
        riskLevel: 'HIGH',
        pnl: isWin ? (Math.random() * 500) : -(Math.random() * 500),
        slippage: 0.01,
        fee: 2.5,
        note: 'WS Simulated Trade'
      };

      setData(prev => ({
        ...prev,
        recentClosedTrades: [trade, ...prev.recentClosedTrades].slice(0, 50)
      }));
    }, 5000);

    return () => {
      clearTimeout(connectTimer);
      clearInterval(interval);
      clearInterval(tradeInterval);
    };
  }, []);

  return { data, isConnected };
}

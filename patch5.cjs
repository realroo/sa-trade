const fs = require('fs');

let content = fs.readFileSync('src/App.tsx', 'utf8');

content = content.replace(
  /const autoTraderStateRef = useRef\(\{[\s\S]*?\}\);[\s\S]*?\}, \[autoTraderPnl, autoTraderDrawdown, autoTraderAllocatedFunds\]\);/,
  `const autoTraderStateRef = useRef({
    pnl: 0,
    drawdown: 0,
    allocatedFunds: 0,
    trades: [] as any[],
    winCount: 0,
    lossCount: 0
  });
  useEffect(() => {
    autoTraderStateRef.current = {
      pnl: autoTraderPnl,
      drawdown: autoTraderDrawdown,
      allocatedFunds: autoTraderAllocatedFunds,
      trades: autoTraderTrades,
      winCount: autoTraderWinCount,
      lossCount: autoTraderLossCount
    };
  }, [autoTraderPnl, autoTraderDrawdown, autoTraderAllocatedFunds, autoTraderTrades, autoTraderWinCount, autoTraderLossCount]);`
);

// Now update circuit breaker to use refs
content = content.replace(
  /const sessionEnd = \{[\s\S]*?tradeLogs: \[newTrade, \.\.\.autoTraderTrades\]\s*\};/,
  `const sessionEnd = {
                     sessionId: Math.random().toString(36).substring(2, 10),
                     startTime: autoTraderStartTime || Date.now(),
                     endTime: Date.now(),
                     initialCapital: allocated,
                     finalCapital: newEquity,
                     netPnL: newPnl,
                     totalTrades: autoTraderStateRef.current.trades.length + 1,
                     winRate: ((autoTraderStateRef.current.winCount + (realizedPnl > 0 ? 1 : 0)) / (autoTraderStateRef.current.trades.length + 1)) * 100,
                     terminationReason: "Circuit Breaker: -20% DD",
                     tradeLogs: [newTrade, ...autoTraderStateRef.current.trades]
                   };`
);

// And update the Stop User button to use the new sessionEnd format but wait, the Stop button uses `autoTraderTrades` directly.
// The Stop button is inside an onClick handler, so it ALWAYS has access to the latest state! We don't need to change the stop button. 

fs.writeFileSync('src/App.tsx', content);

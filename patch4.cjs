const fs = require('fs');

let content = fs.readFileSync('src/App.tsx', 'utf8');

content = content.replace(
  /const sessionEnd = \{[\s\S]*?terminationReason: "Circuit Breaker: -20% DD"\s*\};/,
  `const sessionEnd = {
                     sessionId: Math.random().toString(36).substring(2, 10),
                     startTime: autoTraderStartTime,
                     endTime: Date.now(),
                     initialCapital: allocated,
                     finalCapital: newEquity,
                     netPnL: newPnl,
                     totalTrades: autoTraderTrades.length + 1, // Include the current trade
                     winRate: ((autoTraderWinCount + (realizedPnl > 0 ? 1 : 0)) / (autoTraderTrades.length + 1)) * 100,
                     terminationReason: "Circuit Breaker: -20% DD",
                     tradeLogs: [newTrade, ...autoTraderTrades]
                   };`
);

fs.writeFileSync('src/App.tsx', content);

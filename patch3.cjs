const fs = require('fs');

let content = fs.readFileSync('src/App.tsx', 'utf8');

content = content.replace(
  /const newSession = \{[\s\S]*?trades: \[\.\.\.autoTraderTrades\]\s*\};/,
  `const newSession = {
                                sessionId: Math.random().toString(36).substring(2, 10),
                                startTime: autoTraderStartTime,
                                endTime: Date.now(),
                                initialCapital: autoTraderAllocatedFunds,
                                finalCapital: autoTraderAllocatedFunds + autoTraderPnl,
                                netPnL: autoTraderPnl,
                                totalTrades: autoTraderTrades.length,
                                winRate: autoTraderTrades.length > 0 ? (autoTraderWinCount / autoTraderTrades.length) * 100 : 0,
                                terminationReason: "User Stopped",
                                tradeLogs: [...autoTraderTrades]
                              };`
);

// Also replace the Historical Sessions Panel with the SessionHistory component
const panelRegex = /\{\/\* Historical Sessions Panel \*\/\}[\s\S]*?(?=\s*<\/div>\s*\}\)\s*<\/div>\s*<\/section>)/;
content = content.replace(panelRegex, `{/* Historical Sessions Panel */}
                <div className="mt-2">
                  <SessionHistory sessions={autoTraderSessions} />
                </div>`);

// Also add import for SessionHistory at the top
if (!content.includes('import { SessionHistory }')) {
  content = content.replace(
    /import \{ RiskAnalytics \} from "\.\/components\/RiskAnalytics";/,
    `import { RiskAnalytics } from "./components/RiskAnalytics";\nimport { SessionHistory } from "./components/SessionHistory";`
  );
}

fs.writeFileSync('src/App.tsx', content);

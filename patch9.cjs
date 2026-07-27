const fs = require('fs');
let content = fs.readFileSync('src/App.tsx', 'utf8');

const regex = /const placeTrade = \([\s\S]*?optionStopLossLtp\?: number\s*\) => \{/;

const newLogic = `const placeTrade = (
    symbol: string,
    direction: "BUY" | "SELL" | "SIDEWAYS" | "NEUTRAL",
    entryPrice: number,
    targetPrice: number,
    stopLoss: number,
    timeframe: string,
    isMarketExecute: boolean = false,
    lots: number = 1,
    isOptionsTrade: boolean = false,
    strikePrice?: number,
    optionType?: "CE" | "PE" | "STRANGLE" | "STRADDLE" | "CE + PE",
    optionEntryLtp?: number,
    optionTargetLtp?: number,
    optionDelta?: number,
    optionStopLossLtp?: number
  ) => {
    if (["NIFTY", "BANKNIFTY", "RELIANCE", "TCS"].includes(symbol)) {
      const now = new Date();
      const day = now.getUTCDay();
      const hour = now.getUTCHours();
      const minute = now.getUTCMinutes();
      const timeInMinutes = hour * 60 + minute;
      const isWeekday = day >= 1 && day <= 5;
      
      if (!isWeekday || timeInMinutes < 225 || timeInMinutes > 600) {
        addNotification(\`⛔ Market Closed: Cannot execute trades on Indian asset \${symbol} outside trading hours (9:15 AM - 3:30 PM IST).\`, "error");
        return;
      }
    }

    if (["AAPL"].includes(symbol)) {
      const now = new Date();
      const day = now.getUTCDay();
      const hour = now.getUTCHours();
      const minute = now.getUTCMinutes();
      const timeInMinutes = hour * 60 + minute;
      const isWeekday = day >= 1 && day <= 5;
      
      if (!isWeekday || timeInMinutes < 870 || timeInMinutes > 1260) {
        addNotification(\`⛔ Market Closed: Cannot execute trades on US asset \${symbol} outside trading hours (9:30 AM - 4:00 PM EST).\`, "error");
        return;
      }
    }`;

content = content.replace(regex, newLogic);
fs.writeFileSync('src/App.tsx', content);

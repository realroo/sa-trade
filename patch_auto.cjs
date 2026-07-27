const fs = require('fs');
let content = fs.readFileSync('src/App.tsx', 'utf8');

const regex = /const executeRealisticTrade = async \(\) => \{[\s\S]*?autoTraderStateRef\.current = newStats;\n          \};/;

const newLogic = `const executeRealisticTrade = async () => {
            const getOpenMarkets = () => {
              const now = new Date();
              const day = now.getUTCDay();
              const hour = now.getUTCHours();
              const minute = now.getUTCMinutes();
              const timeInMinutes = hour * 60 + minute;
              
              let openSymbols = [];
              const isWeekday = day >= 1 && day <= 5;
              
              if (autoTraderMarket === "Crypto") {
                openSymbols = ["BTC"]; 
              } 
              else if (autoTraderMarket === "Indices") {
                if (isWeekday && timeInMinutes >= 225 && timeInMinutes <= 600) {
                  openSymbols.push("NIFTY", "BANKNIFTY");
                }
              }
              else if (autoTraderMarket === "Commodities") {
                if (isWeekday) openSymbols.push("GOLD", "SILVER", "BRENT");
              }
              else {
                openSymbols = ["BTC"];
                if (isWeekday) {
                  if (timeInMinutes >= 225 && timeInMinutes <= 600) openSymbols.push("NIFTY", "BANKNIFTY", "RELIANCE");
                  if (timeInMinutes >= 870 && timeInMinutes <= 1260) openSymbols.push("AAPL");
                }
              }
              return openSymbols;
            };
            
            const symbolOptions = getOpenMarkets();
            if (symbolOptions.length === 0) {
                if (Math.random() > 0.8) {
                   setAutoTraderLogs(prevLogs => [
                     \`[\${new Date().toLocaleTimeString()}] ⚠️ AI Scanner Paused: \${autoTraderMarket} markets are currently closed.\`,
                     ...prevLogs
                   ].slice(0, 100));
                }
                return;
            }
            
            const selectedSymbol = symbolOptions[Math.floor(Math.random() * symbolOptions.length)];
            const tradeType = Math.random() > 0.5 ? "BUY" : "SELL";
            const assetData = assetsRef.current.find(a => a.symbol === selectedSymbol);
            if (!assetData) return;
            const requestedPrice = assetData.price;
            
            // Calculate real targets based on live prices
            const isStrongTrend = Math.random() > 0.4;
            const targetProfitPercent = isStrongTrend ? (Math.random() * 0.05) + 0.02 : (Math.random() * 0.01) + 0.005; 
            const initialStopLossPercent = targetProfitPercent / 2.5; 
            
            const targetPrice = tradeType === "BUY" ? requestedPrice * (1 + targetProfitPercent) : requestedPrice * (1 - targetProfitPercent);
            const stopLoss = tradeType === "BUY" ? requestedPrice * (1 - initialStopLossPercent) : requestedPrice * (1 + initialStopLossPercent);
            
            setAutoTraderLogs(prevLogs => [
              \`[\${new Date().toLocaleTimeString()}] 🤖 AI Dispatch: Routed \${tradeType} signal for \${selectedSymbol} to Paper Ledger. Entry: \${requestedPrice.toFixed(2)}, Target: \${targetPrice.toFixed(2)}\`,
              ...prevLogs
            ].slice(0, 100));

            // Actually place the trade into the main paper trading system to use REAL live tracking!
            placeTrade(selectedSymbol, tradeType, requestedPrice, targetPrice, stopLoss, "AI Auto", false, 1);
          };`;

content = content.replace(regex, newLogic);
fs.writeFileSync('src/App.tsx', content);

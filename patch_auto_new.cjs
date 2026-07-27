const fs = require('fs');
let content = fs.readFileSync('src/App.tsx', 'utf8');

const regex = /const executeRealisticTrade = async \(\) => \{[\s\S]*?autoTraderStateRef\.current = newStats;\n          \};/g;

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
            
            // USE REAL LIVE MARKET PRICES ONLY
            const assetData = assetsRef.current.find(a => a.symbol === selectedSymbol);
            if (!assetData) return;
            const requestedPrice = assetData.price;
            
            // 10% to 20% Profit Target
            const targetProfitPercent = (Math.random() * 0.10) + 0.10; // 10-20%
            const initialStopLossPercent = targetProfitPercent / 2.5; 
            
            const targetPrice = tradeType === "BUY" ? requestedPrice * (1 + targetProfitPercent) : requestedPrice * (1 - targetProfitPercent);
            const stopLoss = tradeType === "BUY" ? requestedPrice * (1 - initialStopLossPercent) : requestedPrice * (1 + initialStopLossPercent);
            
            setAutoTraderLogs(prevLogs => [
              \`[\${new Date().toLocaleTimeString()}] 🤖 AI Dispatch: Routed \${tradeType} signal for \${selectedSymbol} to Paper Ledger. Entry: \${requestedPrice.toFixed(2)}, Target: \${targetPrice.toFixed(2)}. [CHART:\${selectedSymbol}]\`,
              ...prevLogs
            ].slice(0, 100));

            // Actually place the trade into the main paper trading system to use REAL live tracking!
            placeTrade(selectedSymbol, tradeType, requestedPrice, targetPrice, stopLoss, "AI Auto", false, 1);
          };`;

content = content.replace(regex, newLogic);

const renderRegex = /autoTraderLogs\.map\(\(log, idx\) => \([\s\S]*?<\/div>\n\s*\)\)/g;

const newRender = `autoTraderLogs.map((log, idx) => (
                              <div key={idx} className={\`\${log.includes("Executed") ? "text-purple-400" : log.includes("initialized") ? "text-blue-400" : "text-gray-400"}\`}>
                                {log.includes("[CHART:") ? (
                                  <>
                                    {log.split("[CHART:")[0]}
                                    <a href={\`https://www.tradingview.com/chart/?symbol=\${encodeURIComponent(getTradingViewSymbol(log.split("[CHART:")[1].split("]")[0]))}\`} target="_blank" rel="noreferrer" className="text-blue-500 hover:underline font-bold">
                                      [View Live Chart on TradingView]
                                    </a>
                                    {log.split("]")[1]}
                                  </>
                                ) : (
                                  log
                                )}
                              </div>
                            ))`;
content = content.replace(renderRegex, newRender);

fs.writeFileSync('src/App.tsx', content);

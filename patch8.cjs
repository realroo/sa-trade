const fs = require('fs');

let content = fs.readFileSync('src/App.tsx', 'utf8');

const regex = /const getOpenMarkets = \(\) => \{[\s\S]*?const selectedSymbol = symbolOptions\[Math.floor\(Math.random\(\) \* symbolOptions\.length\)\];/;

const newLogic = `
            const getOpenMarkets = () => {
              const now = new Date();
              const day = now.getUTCDay(); // 0 is Sunday, 1 is Monday
              const hour = now.getUTCHours();
              const minute = now.getUTCMinutes();
              const timeInMinutes = hour * 60 + minute;
              
              let openSymbols = [];
              const isWeekday = day >= 1 && day <= 5;
              
              if (autoTraderMarket === "Crypto") {
                openSymbols = ["BTC"]; // Crypto is 24/7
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
                // "Options" or All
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
                // If market is closed, don't trade. Log a message occasionally.
                if (Math.random() > 0.8) {
                   setAutoTraderLogs(prevLogs => [
                     \`[\${new Date().toLocaleTimeString()}] ⚠️ AI Scanner Paused: \${autoTraderMarket} markets are currently closed.\`,
                     ...prevLogs
                   ].slice(0, 100));
                }
                return;
            }
            
            const selectedSymbol = symbolOptions[Math.floor(Math.random() * symbolOptions.length)];
`;

content = content.replace(regex, newLogic);
fs.writeFileSync('src/App.tsx', content);

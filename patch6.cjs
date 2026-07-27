const fs = require('fs');

let content = fs.readFileSync('src/App.tsx', 'utf8');

const regex = /const symbolOptions = \["BTC", "NIFTY", "GOLD", "RELIANCE", "AAPL", "BANKNIFTY", "SILVER"\];\s*const selectedSymbol = symbolOptions\[Math.floor\(Math.random\(\)\*symbolOptions.length\)\];/;

const newLogic = `
            const getOpenMarkets = () => {
              const now = new Date();
              const day = now.getUTCDay(); // 0 is Sunday, 1 is Monday
              const hour = now.getUTCHours();
              const minute = now.getUTCMinutes();
              const timeInMinutes = hour * 60 + minute;
              
              const openSymbols = ["BTC"]; // Crypto is always open 24/7
              
              const isWeekday = day >= 1 && day <= 5;
              
              if (isWeekday) {
                // Indian Markets (NIFTY, BANKNIFTY, RELIANCE): 9:15 AM to 3:30 PM IST (IST is UTC + 5:30)
                // 9:15 AM IST = 3:45 AM UTC = 225 mins
                // 3:30 PM IST = 10:00 AM UTC = 600 mins
                if (timeInMinutes >= 225 && timeInMinutes <= 600) {
                  openSymbols.push("NIFTY", "BANKNIFTY", "RELIANCE");
                }
                
                // US Markets (AAPL): 9:30 AM to 4:00 PM EST (UTC - 4/5, let's use UTC - 5 for standard time)
                // 9:30 AM EST = 2:30 PM UTC = 870 mins
                // 4:00 PM EST = 9:00 PM UTC = 1260 mins
                if (timeInMinutes >= 870 && timeInMinutes <= 1260) {
                  openSymbols.push("AAPL");
                }
                
                // Commodities (GOLD, SILVER): Typically open 23 hours a day on weekdays. Let's say mostly open.
                openSymbols.push("GOLD", "SILVER");
              }
              
              return openSymbols;
            };
            
            const symbolOptions = getOpenMarkets();
            const selectedSymbol = symbolOptions[Math.floor(Math.random() * symbolOptions.length)];
`;

content = content.replace(regex, newLogic);
fs.writeFileSync('src/App.tsx', content);

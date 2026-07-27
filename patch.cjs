const fs = require('fs');

let content = fs.readFileSync('src/App.tsx', 'utf8');

const regex = /const executeRealisticTrade = async \(\) => \{[\s\S]*?setAutoTraderTrades\(prev => \[newTrade, \.\.\.prev\]\.slice\(0, 50\)\);\s*\};\s*executeRealisticTrade\(\);/;
console.log("Match found: ", regex.test(content));

const newLogic = `const executeRealisticTrade = async () => {
            // Market Frictions Configuration
            const MARKET_FRICTION_CONFIG = {
              minSlippagePercent: 0.0005, // 0.05% slippage on best-case scenario
              maxSlippagePercent: 0.002, // 0.2% slippage on bad fills
              makerFeePercent: 0.0002, // 0.02% maker fee
              takerFeePercent: 0.0005, // 0.05% taker fee
              minLatencyMs: 50, // Best case network latency
              maxLatencyMs: 200, // Worst case network latency
              latencyPriceVolatility: 0.0005 // Up to 0.05% random price drift during network delay
            };

            // 1. Alpha Generation & Target Realized PnL (0.1% to 1.5%)
            let winProbability = 0.55;
            if (autoTraderRiskLevel === "Low") winProbability = 0.65;
            else if (autoTraderRiskLevel === "Medium") winProbability = 0.60;
            else if (autoTraderRiskLevel === "High") winProbability = 0.55;
            
            if (autoTraderModel === "gemini-2.5-flash") winProbability += 0.08;
            else if (autoTraderModel === "gemini-2.0-flash") winProbability += 0.06;
            else if (autoTraderModel === "gemini-1.5-pro") winProbability += 0.04;
            
            const isWin = Math.random() < winProbability;
            
            // Define realistic structural profit/loss margins (0.1% to 1.5%)
            const targetProfitPercent = (Math.random() * 0.014) + 0.001; // 0.1% to 1.5%
            const stopLossPercent = targetProfitPercent / (Math.random() * 0.5 + 1.2); // Win/Loss Ratio ~ 1.2x to 1.7x
            
            // 2. Dynamic Position Sizing (Kelly Criterion)
            const p = winProbability;
            const q = 1 - p;
            const b = targetProfitPercent / stopLossPercent; // Win/Loss ratio
            
            // Kelly Formula: f* = (p * b - q) / b
            const kellyFraction = (p * b - q) / b;
            
            // Fractional Kelly for safety (Half-Kelly)
            let fractionToRisk = Math.max(0, kellyFraction * 0.5); 
            
            // Strict Risk Limits (1% - 2% max per trade)
            const maxRiskLimit = autoTraderRiskLevel === "Low" ? 0.01 : 
                                 autoTraderRiskLevel === "Medium" ? 0.015 : 0.02;
            fractionToRisk = Math.min(fractionToRisk, maxRiskLimit);
            
            // 3. Strict Drawdown Brakes
            const currentDrawdown = autoTraderStateRef.current.drawdown;
            if (currentDrawdown > 5) {
                // Scale down position risk by 25% if DD > 5%
                fractionToRisk *= 0.75;
            }
            if (currentDrawdown > 10) {
                fractionToRisk *= 0.5; // Additional scaling if DD > 10%
            }

            const allocated = autoTraderAllocatedFunds; // Base capital
            const currentEquity = allocated + autoTraderStateRef.current.pnl; // Reinvesting/compounding
            
            const capitalToDeploy = currentEquity * fractionToRisk;
            
            const symbolOptions = ["BTC", "NIFTY", "GOLD", "RELIANCE", "AAPL", "BANKNIFTY", "SILVER"];
            const selectedSymbol = symbolOptions[Math.floor(Math.random()*symbolOptions.length)];
            const tradeType = Math.random() > 0.5 ? "BUY" : "SELL";
            
            // 1. Initial Requested Price (from real-time simulated market data)
            const assetData = assetsRef.current.find(a => a.symbol === selectedSymbol);
            const requestedPrice = assetData ? assetData.price : Math.floor(Math.random() * 50000) + 1000;
            
            // 2. Zero Latency Illusion: Asynchronous Network Delay
            const latencyMs = Math.floor(Math.random() * (MARKET_FRICTION_CONFIG.maxLatencyMs - MARKET_FRICTION_CONFIG.minLatencyMs)) + MARKET_FRICTION_CONFIG.minLatencyMs;
            await new Promise(res => setTimeout(res, latencyMs));
            
            // Price drift during latency (simulating how the market moves while the packet is traveling)
            const driftDir = Math.random() > 0.5 ? 1 : -1;
            const driftAmount = requestedPrice * (Math.random() * MARKET_FRICTION_CONFIG.latencyPriceVolatility);
            const postLatencyPrice = requestedPrice + (driftDir * driftAmount);
            
            // 3. Market Impact & The Illusion of Perfect Fills (Slippage)
            const tradeQuantity = capitalToDeploy / postLatencyPrice;
            
            const randomSlippage = MARKET_FRICTION_CONFIG.minSlippagePercent + Math.random() * (MARKET_FRICTION_CONFIG.maxSlippagePercent - MARKET_FRICTION_CONFIG.minSlippagePercent);
            const totalSlippagePercent = randomSlippage;
            
            // Slippage makes execution price strictly worse
            const executionPrice = tradeType === "BUY" 
              ? postLatencyPrice * (1 + totalSlippagePercent) 
              : postLatencyPrice * (1 - totalSlippagePercent);
              
            const slippageLoss = Math.abs(executionPrice - requestedPrice) * tradeQuantity;
            
            // 4. Transaction Costs
            const tradeValue = tradeQuantity * postLatencyPrice;
            // Pay maker fee on entry (assuming limit order filled) and taker fee on exit (assuming market stop/target)
            const entryFee = tradeValue * MARKET_FRICTION_CONFIG.makerFeePercent;
            const exitFee = tradeValue * MARKET_FRICTION_CONFIG.takerFeePercent;
            const roundTripFees = entryFee + exitFee;
            
            // 5. Calculate Realized PnL based on mathematical targets
            let theoreticalPnl = isWin 
                ? capitalToDeploy * targetProfitPercent 
                : -capitalToDeploy * stopLossPercent;
            
            // Subtract friction penalties from the theoretical PnL
            const realizedPnl = theoreticalPnl - slippageLoss - roundTripFees;
            
            // Calculate synthetic exit price based on actual realized PnL
            let exitPrice = executionPrice;
            if (tradeType === "BUY") {
              exitPrice = executionPrice + (realizedPnl / tradeQuantity);
            } else {
              exitPrice = executionPrice - (realizedPnl / tradeQuantity);
            }

            const newTrade = {
              id: Math.random().toString(36).substring(7),
              symbol: selectedSymbol,
              type: tradeType,
              time: new Date().toLocaleTimeString(),
              price: executionPrice, // The degraded fill price
              exitPrice: exitPrice,
              capitalUsed: capitalToDeploy,
              quantity: tradeQuantity,
              strategy: autoTraderStrategy,
              riskLevel: autoTraderRiskLevel,
              pnl: realizedPnl,
              slippage: slippageLoss,
              fee: roundTripFees
            };
            
            // Update performance counters based on realized results
            if (realizedPnl > 0) setAutoTraderWinCount(c => c + 1);
            else setAutoTraderLossCount(c => c + 1);
            
            // Asynchronously log to the backend
            fetch("/api/auto-trader/log", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                tradeId: newTrade.id,
                timestamp: newTrade.time,
                symbol: newTrade.symbol,
                type: newTrade.type,
                price: newTrade.price,
                quantity: newTrade.quantity,
                pnl: newTrade.pnl,
                fee: newTrade.fee,
                slippage: newTrade.slippage,
                strategy: newTrade.strategy,
                riskLevel: newTrade.riskLevel,
                model: autoTraderModel,
                allocatedCapital: currentEquity
              })
            }).catch(err => console.error("Failed to log trade to backend:", err));
            
            setAutoTraderLogs(prevLogs => [
              \`[\${new Date().toLocaleTimeString()}] Filled \${newTrade.type} on \${newTrade.symbol} at \$\${newTrade.price.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})} | Slip: -\$\${slippageLoss.toFixed(2)} | Fee: -\$\${roundTripFees.toFixed(2)} | Realized PnL: \${realizedPnl >= 0 ? '+' : '-'}\$\${Math.abs(realizedPnl).toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}\`,
              ...prevLogs
            ].slice(0, 100));
            
            setAutoTraderPnl(current => {
               const newPnl = current + realizedPnl;
               const newEquity = allocated + newPnl;
               
               // Check 20% drawdown kill switch
               if (newEquity <= allocated * 0.8) {
                 setTimeout(() => {
                   setAutoTraderActive(false);
                   addNotification("🚨 CRITICAL: 20% Max Drawdown Reached. AI Trader Halted to preserve capital.", "error");
                   setAutoTraderLogs(prevLogs => [\`[\${new Date().toLocaleTimeString()}] 🚨 EMERGENCY STOP: 20% Drawdown reached. Trading halted.\`, ...prevLogs].slice(0, 100));
                 }, 100);
               }
               
               setAutoTraderPeakEquity(peak => {
                 const newPeak = Math.max(peak || allocated, newEquity);
                 const dd = ((newPeak - newEquity) / newPeak) * 100;
                 setAutoTraderDrawdown(dd);
                 return newPeak;
               });
               return newPnl;
            });
            
            setAutoTraderTrades(prev => [newTrade, ...prev].slice(0, 50));
          };
          
          executeRealisticTrade();`;

content = content.replace(regex, newLogic);
fs.writeFileSync('src/App.tsx', content);

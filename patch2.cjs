const fs = require('fs');

let content = fs.readFileSync('src/App.tsx', 'utf8');

const regex = /const executeRealisticTrade = async \(\) => \{[\s\S]*?setAutoTraderTrades\(prev => \[newTrade, \.\.\.prev\]\.slice\(0, 50\)\);\s*\};\s*executeRealisticTrade\(\);/;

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

            // 1. Alpha Generation & AI Momentum Analysis
            let winProbability = 0.55;
            if (autoTraderRiskLevel === "Low") winProbability = 0.65;
            else if (autoTraderRiskLevel === "Medium") winProbability = 0.60;
            else if (autoTraderRiskLevel === "High") winProbability = 0.55;
            
            if (autoTraderModel === "gemini-2.5-flash") winProbability += 0.08;
            else if (autoTraderModel === "gemini-2.0-flash") winProbability += 0.06;
            else if (autoTraderModel === "gemini-1.5-pro") winProbability += 0.04;
            
            // AI detects strong trend/momentum vs range-bound
            const isStrongTrend = Math.random() > 0.4; // 60% chance AI detects strong momentum
            
            // Define realistic structural profit margins (Increased Profit Horizon: 2% to 5%+)
            const targetProfitPercent = isStrongTrend ? (Math.random() * 0.03) + 0.02 : (Math.random() * 0.01) + 0.01; 
            const initialStopLossPercent = targetProfitPercent / (Math.random() * 0.5 + 1.2); 
            
            // 2. Dynamic Position Sizing (Kelly Criterion)
            const p = winProbability;
            const q = 1 - p;
            const b = targetProfitPercent / initialStopLossPercent; 
            const kellyFraction = (p * b - q) / b;
            let fractionToRisk = Math.max(0, kellyFraction * 0.5); // Half-Kelly
            
            const maxRiskLimit = autoTraderRiskLevel === "Low" ? 0.01 : 
                                 autoTraderRiskLevel === "Medium" ? 0.015 : 0.02;
            fractionToRisk = Math.min(fractionToRisk, maxRiskLimit);
            
            // 3. Strict Drawdown Brakes
            const currentDrawdown = autoTraderStateRef.current.drawdown;
            if (currentDrawdown > 5) fractionToRisk *= 0.75;
            if (currentDrawdown > 10) fractionToRisk *= 0.5;

            const allocated = autoTraderAllocatedFunds; 
            const currentEquity = allocated + autoTraderStateRef.current.pnl; 
            const capitalToDeploy = currentEquity * fractionToRisk;
            
            const symbolOptions = ["BTC", "NIFTY", "GOLD", "RELIANCE", "AAPL", "BANKNIFTY", "SILVER"];
            const selectedSymbol = symbolOptions[Math.floor(Math.random()*symbolOptions.length)];
            const tradeType = Math.random() > 0.5 ? "BUY" : "SELL";
            
            const assetData = assetsRef.current.find(a => a.symbol === selectedSymbol);
            const requestedPrice = assetData ? assetData.price : Math.floor(Math.random() * 50000) + 1000;
            
            const latencyMs = Math.floor(Math.random() * (MARKET_FRICTION_CONFIG.maxLatencyMs - MARKET_FRICTION_CONFIG.minLatencyMs)) + MARKET_FRICTION_CONFIG.minLatencyMs;
            await new Promise(res => setTimeout(res, latencyMs));
            
            const driftDir = Math.random() > 0.5 ? 1 : -1;
            const driftAmount = requestedPrice * (Math.random() * MARKET_FRICTION_CONFIG.latencyPriceVolatility);
            const postLatencyPrice = requestedPrice + (driftDir * driftAmount);
            
            const tradeQuantity = capitalToDeploy / postLatencyPrice;
            const randomSlippage = MARKET_FRICTION_CONFIG.minSlippagePercent + Math.random() * (MARKET_FRICTION_CONFIG.maxSlippagePercent - MARKET_FRICTION_CONFIG.minSlippagePercent);
            
            const executionPrice = tradeType === "BUY" 
              ? postLatencyPrice * (1 + randomSlippage) 
              : postLatencyPrice * (1 - randomSlippage);
              
            const slippageLoss = Math.abs(executionPrice - requestedPrice) * tradeQuantity;
            
            const tradeValue = tradeQuantity * postLatencyPrice;
            const entryFee = tradeValue * MARKET_FRICTION_CONFIG.makerFeePercent;
            const exitFee = tradeValue * MARKET_FRICTION_CONFIG.takerFeePercent;
            const roundTripFees = entryFee + exitFee;
            
            // 4. Dynamic Profit Trailing & Break-Even Logic Simulation
            /*
              AI Decision Tree:
              1. Does the trade reach the +1% milestone before hitting initial SL?
              2. If YES -> Move SL to Break-Even (entry price + fees).
              3. If Strong Trend -> Activate ATR Trailing Stop (Let winners run).
                 Exit occurs at Max Favorable Excursion (MFE) minus trailing ATR distance.
              4. If Range Bound -> Exit at Fixed Target.
            */
            const milestonePercent = 0.01; // 1% milestone to trigger BE stop
            const reachesMilestone = Math.random() < winProbability + 0.15; // Higher probability to just reach 1% than full target
            
            let theoreticalPnl = 0;
            let executionNote = "";

            if (reachesMilestone) {
                // Milestone reached! Hard SL is now moved to Break-Even.
                const reachesFullTargetOrMFE = Math.random() < winProbability;
                
                if (reachesFullTargetOrMFE) {
                    if (isStrongTrend) {
                        // AI engages ATR Trailing Stop
                        // Max Favorable Excursion (MFE) goes beyond initial target
                        const mfePercent = targetProfitPercent + (Math.random() * 0.03); // Pushes up to extra 3%
                        const trailingAtrDistance = 0.008; // Trails by 0.8%
                        const exitPercent = mfePercent - trailingAtrDistance;
                        theoreticalPnl = capitalToDeploy * exitPercent;
                        executionNote = "Trailing Stop Triggered (Maximized Profit)";
                    } else {
                        // Exits at Fixed Target
                        theoreticalPnl = capitalToDeploy * targetProfitPercent;
                        executionNote = "Fixed Target Reached";
                    }
                } else {
                    // Reverses after milestone, hits Break-Even Stop
                    theoreticalPnl = 0; 
                    executionNote = "Stopped Out at Break-Even (Capital Preserved)";
                }
            } else {
                // Fails to reach milestone, hits initial SL
                theoreticalPnl = -capitalToDeploy * initialStopLossPercent;
                executionNote = "Initial Stop-Loss Hit";
            }
            
            const realizedPnl = theoreticalPnl - slippageLoss - roundTripFees;
            
            let exitPrice = executionPrice;
            if (tradeType === "BUY") exitPrice = executionPrice + (realizedPnl / tradeQuantity);
            else exitPrice = executionPrice - (realizedPnl / tradeQuantity);

            const newTrade = {
              id: Math.random().toString(36).substring(7),
              symbol: selectedSymbol,
              type: tradeType,
              time: new Date().toLocaleTimeString(),
              price: executionPrice,
              exitPrice: exitPrice,
              capitalUsed: capitalToDeploy,
              quantity: tradeQuantity,
              strategy: autoTraderStrategy,
              riskLevel: autoTraderRiskLevel,
              pnl: realizedPnl,
              slippage: slippageLoss,
              fee: roundTripFees,
              note: executionNote
            };
            
            if (realizedPnl > 0) setAutoTraderWinCount(c => c + 1);
            else if (realizedPnl < 0) setAutoTraderLossCount(c => c + 1);
            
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
                allocatedCapital: currentEquity,
                note: newTrade.note
              })
            }).catch(err => console.error("Failed to log trade:", err));
            
            setAutoTraderLogs(prevLogs => [
              \`[\${new Date().toLocaleTimeString()}] \${executionNote}: \${newTrade.type} \${newTrade.symbol} | PnL: \${realizedPnl >= 0 ? '+' : '-'}\$\${Math.abs(realizedPnl).toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}\`,
              ...prevLogs
            ].slice(0, 100));
            
            setAutoTraderPnl(current => {
               const newPnl = current + realizedPnl;
               const newEquity = allocated + newPnl;
               
               if (newEquity <= allocated * 0.8) {
                 setTimeout(() => {
                   setAutoTraderActive(false);
                   addNotification("🚨 CRITICAL: 20% Max Drawdown Reached. Circuit Breaker Activated.", "error");
                   setAutoTraderLogs(prevLogs => [\`[\${new Date().toLocaleTimeString()}] 🚨 CIRCUIT BREAKER: -20% Drawdown reached. Trading halted and positions closed.\`, ...prevLogs].slice(0, 100));
                   
                   // Save Session History on Kill Switch
                   const sessionEnd = {
                     sessionId: Math.random().toString(36).substring(2, 10),
                     startTime: autoTraderStartTime,
                     endTime: Date.now(),
                     initialCapital: allocated,
                     finalCapital: newEquity,
                     netPnL: newPnl,
                     terminationReason: "Circuit Breaker: -20% DD"
                   };
                   setAutoTraderSessions(prev => [sessionEnd, ...prev]);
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

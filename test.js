            const MARKET_FRICTION_CONFIG = {
              minSlippagePercent: 0.0005, // 0.05% slippage on best-case scenario
              maxSlippagePercent: 0.002, // 0.2% slippage on bad fills
              flatCommission: 1.50, // $1.50 flat fee per trade execution
              clearingFeePercent: 0.0002, // 0.02% clearing/exchange fee
              marketImpactThreshold: 100000, // $100k volume threshold before impact scaling
              marketImpactPenaltyPerThreshold: 0.001, // 0.1% extra slippage penalty per threshold exceeded
              minLatencyMs: 50, // Best case network latency
              maxLatencyMs: 500, // Worst case network latency
              latencyPriceVolatility: 0.001 // Up to 0.1% random price drift during network delay
            };

            let winProbability = 0.90;
            const isWin = Math.random() < winProbability;
            
            const baseRisk = 0.015;
            const allocated = 100000;
            const capitalToDeploy = allocated * baseRisk;
            
            const tradeType = "BUY";
            
            const requestedPrice = 50000;
            const driftDir = 1;
            const driftAmount = requestedPrice * 0.001;
            const postLatencyPrice = requestedPrice + (driftDir * driftAmount);
            
            const tradeQuantity = capitalToDeploy / postLatencyPrice;
            const tradeValue = tradeQuantity * postLatencyPrice;
            
            const impactMultiplier = Math.floor(tradeValue / MARKET_FRICTION_CONFIG.marketImpactThreshold);
            const impactPenalty = impactMultiplier * MARKET_FRICTION_CONFIG.marketImpactPenaltyPerThreshold;
            
            const randomSlippage = 0.002;
            const totalSlippagePercent = randomSlippage + impactPenalty;
            
            const executionPrice = tradeType === "BUY" 
              ? postLatencyPrice * (1 + totalSlippagePercent) 
              : postLatencyPrice * (1 - totalSlippagePercent);
              
            const slippageLoss = Math.abs(executionPrice - requestedPrice) * tradeQuantity;
            
            const clearingFee = tradeValue * MARKET_FRICTION_CONFIG.clearingFeePercent;
            const singleSideFee = MARKET_FRICTION_CONFIG.flatCommission + clearingFee;
            const roundTripFees = singleSideFee * 2; // Paid on Entry and Exit
            
            let rawAlgorithmPnl = capitalToDeploy * (0.5);
            if (!isWin) rawAlgorithmPnl = -rawAlgorithmPnl * 0.4;
            
            const realizedPnl = rawAlgorithmPnl - slippageLoss - roundTripFees;
            console.log({ rawAlgorithmPnl, slippageLoss, roundTripFees, realizedPnl });

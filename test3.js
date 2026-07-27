            let winProbability = 0.55;
            let targetProfitPercent = 0.005;
            let stopLossPercent = 0.0025;
            
            const p = winProbability;
            const q = 1 - p;
            const b = targetProfitPercent / stopLossPercent; // Win/Loss ratio
            
            let kellyFraction = (p * b - q) / b;
            console.log(kellyFraction)

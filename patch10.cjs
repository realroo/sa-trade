const fs = require('fs');
let content = fs.readFileSync('src/App.tsx', 'utf8');

// Increase target profits significantly
content = content.replace(
  /const targetProfitPercent = isStrongTrend \? \(Math\.random\(\) \* 0\.05\) \+ 0\.03 : \(Math\.random\(\) \* 0\.02\) \+ 0\.01;/,
  `const targetProfitPercent = isStrongTrend ? (Math.random() * 0.15) + 0.05 : (Math.random() * 0.05) + 0.02;`
);

// Increase the Kelly Fraction usage to risk more capital
content = content.replace(
  /let fractionToRisk = Math\.max\(0, kellyFraction \* 0\.5\); \/\/ Half-Kelly/,
  `let fractionToRisk = Math.max(0, kellyFraction * 0.8); // 80% Kelly for higher profit potential`
);

// Boost the base win probabilities even higher to ensure sustained profitability
content = content.replace(
  /let winProbability = 0\.65;\s*if \(autoTraderRiskLevel === "Low"\) winProbability = 0\.75;\s*else if \(autoTraderRiskLevel === "Medium"\) winProbability = 0\.70;\s*else if \(autoTraderRiskLevel === "High"\) winProbability = 0\.65;/,
  `let winProbability = 0.75;
            if (autoTraderRiskLevel === "Low") winProbability = 0.85;
            else if (autoTraderRiskLevel === "Medium") winProbability = 0.80;
            else if (autoTraderRiskLevel === "High") winProbability = 0.75;`
);

// Make the max risk limit higher
content = content.replace(
  /const maxRiskLimit = autoTraderRiskLevel === "Low" \? 0\.03 :\s*autoTraderRiskLevel === "Medium" \? 0\.08 : 0\.15;/,
  `const maxRiskLimit = autoTraderRiskLevel === "Low" ? 0.05 : 
                                 autoTraderRiskLevel === "Medium" ? 0.15 : 0.25;`
);

fs.writeFileSync('src/App.tsx', content);

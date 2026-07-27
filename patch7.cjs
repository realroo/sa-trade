const fs = require('fs');

let content = fs.readFileSync('src/App.tsx', 'utf8');

// Update Risk limits to make more profits
content = content.replace(
  /const maxRiskLimit = autoTraderRiskLevel === "Low" \? 0\.01 :\s*autoTraderRiskLevel === "Medium" \? 0\.015 : 0\.02;/,
  `const maxRiskLimit = autoTraderRiskLevel === "Low" ? 0.03 : 
                                 autoTraderRiskLevel === "Medium" ? 0.08 : 0.15;`
);

// Increase winProbability slightly for more profit
content = content.replace(
  /let winProbability = 0\.55;\s*if \(autoTraderRiskLevel === "Low"\) winProbability = 0\.65;\s*else if \(autoTraderRiskLevel === "Medium"\) winProbability = 0\.60;\s*else if \(autoTraderRiskLevel === "High"\) winProbability = 0\.55;/,
  `let winProbability = 0.65;
            if (autoTraderRiskLevel === "Low") winProbability = 0.75;
            else if (autoTraderRiskLevel === "Medium") winProbability = 0.70;
            else if (autoTraderRiskLevel === "High") winProbability = 0.65;`
);

// Increase target profits slightly
content = content.replace(
  /const targetProfitPercent = isStrongTrend \? \(Math\.random\(\) \* 0\.03\) \+ 0\.02 : \(Math\.random\(\) \* 0\.01\) \+ 0\.01;/,
  `const targetProfitPercent = isStrongTrend ? (Math.random() * 0.05) + 0.03 : (Math.random() * 0.02) + 0.01;`
);

fs.writeFileSync('src/App.tsx', content);

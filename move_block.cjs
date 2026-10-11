const fs = require('fs');
let content = fs.readFileSync('src/App.tsx', 'utf8');

const match = content.match(/\s*\/\/ Derived state for AutoTrader[\s\S]*?const autoTraderDrawdown = 0;\n/);
if (match) {
  content = content.replace(match[0], '');
  // Insert it before placeTrade
  content = content.replace(/  const placeTrade = \(\n/, match[0] + '\n  const placeTrade = (\n');
}

// Remove setAutoTraderPeakEquity
content = content.replace(/setAutoTraderPeakEquity\(val\);/g, '// setAutoTraderPeakEquity(val);');

fs.writeFileSync('src/App.tsx', content);

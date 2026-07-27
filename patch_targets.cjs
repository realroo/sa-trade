const fs = require('fs');
let content = fs.readFileSync('src/App.tsx', 'utf8');

// Revert AI Auto Trader target profit logic to more realistic intraday scalps
content = content.replace(
  /const targetProfitPercent = isStrongTrend \? \(Math\.random\(\) \* 0\.05\) \+ 0\.02 : \(Math\.random\(\) \* 0\.01\) \+ 0\.005;/,
  `const targetProfitPercent = isStrongTrend ? (Math.random() * 0.005) + 0.002 : (Math.random() * 0.002) + 0.001; // Realistic micro scalps (0.1% to 0.5%)`
);

fs.writeFileSync('src/App.tsx', content);

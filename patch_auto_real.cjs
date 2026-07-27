const fs = require('fs');
let content = fs.readFileSync('src/App.tsx', 'utf8');

// Replace the specific target profit line
content = content.replace(
  /const targetProfitPercent = isStrongTrend \? \(Math\.random\(\) \* 0\.15\) \+ 0\.05 : \(Math\.random\(\) \* 0\.05\) \+ 0\.02;/,
  `const targetProfitPercent = isStrongTrend ? (Math.random() * 0.005) + 0.002 : (Math.random() * 0.002) + 0.001; // REALISTIC MICRO SCALPS`
);

fs.writeFileSync('src/App.tsx', content);

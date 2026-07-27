const fs = require('fs');
let content = fs.readFileSync('src/App.tsx', 'utf8');

// Change text to say TradingView API
content = content.replace(
  /title="Toggle automatic real-time TradingView Scanner market price syncing">/,
  `title="Toggle automatic real-time TradingView Scanner market price syncing">`
);

content = content.replace(
  /<span className="text-gray-400 text-\[10px\]">TradingView Live Feed<\/span>/g,
  `<span className="text-gray-400 text-[10px]">TradingView API</span>`
);

fs.writeFileSync('src/App.tsx', content);

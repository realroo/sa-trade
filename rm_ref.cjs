const fs = require('fs');
let content = fs.readFileSync('src/App.tsx', 'utf8');

content = content.replace(/  const autoTraderStateRef = useRef\(\{[\s\S]*?\}\, \[.*?\]\)\;/g, '');

fs.writeFileSync('src/App.tsx', content);

require('dotenv').config();
process.env.GEMINI_API_KEY = 'invalid';
const { execSync } = require('child_process');

try {
  const result = execSync(`curl -s -X POST http://localhost:3000/api/predict -H "Content-Type: application/json" -d '{"symbol":"BTC/USD","currentPrice":65000,"changePercent":1.2,"timeframe":"15m","bias":"AUTO","stricteness":1.0,"confidencePenalty":0,"assetType":"CRYPTO","candles":[{"time":"10:00","open":64000,"high":65500,"low":63000,"close":65000,"volume":100}]}'`);
  console.log(result.toString());
} catch(e) {
  console.log(e);
}

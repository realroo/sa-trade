const fs = require('fs');
let content = fs.readFileSync('src/App.tsx', 'utf8');

const regex = /\{activeTab === "papertrading" && \(\(\) => \{/;

const brokerButton = `<div className="flex gap-2">
                      <button onClick={() => alert('Binance API Connect: Redirecting to OAuth...')} className="bg-yellow-500/20 text-yellow-500 border border-yellow-500/50 hover:bg-yellow-500/30 px-3 py-1.5 rounded text-xs font-bold transition">Connect Binance</button>
                      <button onClick={() => alert('Zerodha Kite Connect: Redirecting to OAuth...')} className="bg-orange-500/20 text-orange-500 border border-orange-500/50 hover:bg-orange-500/30 px-3 py-1.5 rounded text-xs font-bold transition">Connect Zerodha</button>
                    </div>`;

const replaceWith = `{activeTab === "papertrading" && (() => {`;

content = content.replace(regex, replaceWith);
fs.writeFileSync('src/App.tsx', content);

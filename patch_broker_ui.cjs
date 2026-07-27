const fs = require('fs');
let content = fs.readFileSync('src/App.tsx', 'utf8');

const regex = /<button\s*onClick=\{\(\) => setActiveTab\("chart"\)\}\s*className="flex items-center gap-2 px-4 py-2 bg-\[\#1A1D23\] hover:bg-\[\#252a35\] border border-gray-700 rounded-md text-xs font-mono font-bold text-blue-400 hover:text-blue-300 transition-all select-none cursor-pointer"\s*>\s*<span>← Return to Trading Terminal<\/span>\s*<\/button>/;

const newButtons = `<div className="flex items-center gap-2">
                      <button onClick={() => alert('Binance API OAuth Flow initialized. Awaiting API Key / Secret generation...')} className="bg-[#FCD535]/10 text-[#FCD535] border border-[#FCD535]/50 hover:bg-[#FCD535]/20 px-3 py-1.5 rounded text-xs font-bold font-mono transition flex items-center gap-2">
                         Link Binance API
                      </button>
                      <button onClick={() => alert('Zerodha Kite Connect OAuth Flow initialized. Awaiting Redirect...')} className="bg-[#E45326]/10 text-[#E45326] border border-[#E45326]/50 hover:bg-[#E45326]/20 px-3 py-1.5 rounded text-xs font-bold font-mono transition flex items-center gap-2">
                         Link Zerodha Kite
                      </button>
                      <button
                        onClick={() => setActiveTab("chart")}
                        className="flex items-center gap-2 px-4 py-2 bg-[#1A1D23] hover:bg-[#252a35] border border-gray-700 rounded-md text-xs font-mono font-bold text-blue-400 hover:text-blue-300 transition-all select-none cursor-pointer"
                      >
                        <span>← Return to Trading Terminal</span>
                      </button>
                    </div>`;

content = content.replace(regex, newButtons);
fs.writeFileSync('src/App.tsx', content);

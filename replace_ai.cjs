const fs = require('fs');
let content = fs.readFileSync('src/App.tsx', 'utf8');

// Find the start and end of the block
const startMarker = '{/* AI Predictor Dashboard */}';
const endMarker = '{/* Volatility Alerts Manager */}';

const startIndex = content.indexOf(startMarker);
const endIndex = content.indexOf(endMarker);

if (startIndex !== -1 && endIndex !== -1) {
  const newBlock = `          {/* AI Corporate Insights Dashboard */}
          <div className="bg-[#0F1115] border border-emerald-800/40 rounded p-4">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-emerald-400" />
                <h3 className="text-xs font-bold text-gray-200 uppercase tracking-wider">AI Financial Insights</h3>
              </div>
              <span className="text-[9px] bg-emerald-500/10 text-emerald-400 font-mono px-1.5 py-0.5 rounded font-bold uppercase tracking-wider">
                {selectedAsset.symbol}
              </span>
            </div>
            
            <p className="text-[11px] text-gray-400 mb-4 leading-relaxed">
              AI-generated summary of historical earnings, macroeconomic news, and corporate financial health.
            </p>

            <div className="space-y-4">
              {/* Earnings History */}
              <div className="bg-[#14171C] p-3 rounded border border-gray-800">
                <h4 className="text-[10px] font-bold text-gray-400 uppercase tracking-wide border-b border-gray-800 pb-1 mb-2 flex items-center gap-1.5">
                  <BarChart3 className="w-3.5 h-3.5 text-blue-400" />
                  Earning Reports (YoY & MoM)
                </h4>
                <div className="space-y-2 text-[11px] font-mono">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-500">Past Month:</span>
                    <span className="text-green-400 font-bold">+4.2%</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-500">Past Year:</span>
                    <span className="text-green-400 font-bold">+18.5%</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-500">Net Profit (TTM):</span>
                    <span className="text-white font-bold font-sans">₹12,450 Cr</span>
                  </div>
                </div>
              </div>

              {/* News & Catalyst */}
              <div className="bg-[#14171C] p-3 rounded border border-gray-800">
                <h4 className="text-[10px] font-bold text-gray-400 uppercase tracking-wide border-b border-gray-800 pb-1 mb-2 flex items-center gap-1.5">
                  <Activity className="w-3.5 h-3.5 text-blue-400" />
                  Latest Market Catalysts
                </h4>
                <div className="space-y-2">
                  <div className="text-[10px] text-gray-300">
                    <span className="text-blue-400 font-semibold mr-1">2h ago:</span>
                    Institutional block deals reported in pre-market. Strong volume expected for {selectedAsset.symbol}.
                  </div>
                  <div className="text-[10px] text-gray-300 border-t border-gray-800/60 pt-2">
                    <span className="text-blue-400 font-semibold mr-1">1d ago:</span>
                    Quarterly guidance updated by management indicating steady growth trajectory.
                  </div>
                </div>
              </div>
            </div>
          </div>

          `;

  content = content.substring(0, startIndex) + newBlock + content.substring(endIndex);
  fs.writeFileSync('src/App.tsx', content);
  console.log('Successfully replaced AI block!');
} else {
  console.log('Could not find markers');
}

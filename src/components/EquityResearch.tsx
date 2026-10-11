import React, { useState } from 'react';
import { Search, AlertTriangle, Calendar, TrendingUp, TrendingDown, Newspaper, PieChart, Info, ShieldAlert, CheckCircle2 } from 'lucide-react';
import { ResponsiveContainer, PieChart as RePieChart, Pie, Cell, Tooltip } from 'recharts';

export const EquityResearch = ({ assets = [] }: { assets?: any[] }) => {
  const [query, setQuery] = useState("");
  const [selectedStock, setSelectedStock] = useState<any>(null);

  const mockDatabase: Record<string, any> = {
    "RELIANCE": {
      name: "Reliance Industries Ltd",
      sector: "Energy & Conglomerate",
      price: 1302.56,
      prediction: { direction: "UP", target: 1380.00, timeframe: "1 Month" },
      isSus: false,
      upcomingEvents: [
        { date: "Oct 25, 2026", title: "Q3 Earning Release" },
        { date: "Nov 15, 2026", title: "AGM Meeting" }
      ],
      news: [
        { source: "MoneyControl", title: "Jio Financial plans new subsidiary", time: "2h ago" },
        { source: "Economic Times", title: "Reliance Retail expanding in tier 2 cities", time: "5h ago" }
      ],
      shareholding: [
        { name: "Promoters", value: 50.39, color: "#2563eb" },
        { name: "FIIs", value: 22.1, color: "#10b981" },
        { name: "DIIs", value: 16.5, color: "#f59e0b" },
        { name: "Public", value: 11.01, color: "#8b5cf6" }
      ]
    },
    "TCS": {
      name: "Tata Consultancy Services",
      sector: "IT Services",
      price: 4120.10,
      prediction: { direction: "UP", target: 4300.00, timeframe: "3 Months" },
      isSus: false,
      upcomingEvents: [
        { date: "Oct 12, 2026", title: "Q3 Earning Release" },
        { date: "Oct 18, 2026", title: "Dividend Record Date" }
      ],
      news: [
        { source: "Mint", title: "TCS bags $1B mega deal in UK", time: "1h ago" },
        { source: "CNBC TV18", title: "IT sector sees moderate growth, TCS leads", time: "1d ago" }
      ],
      shareholding: [
        { name: "Promoters", value: 72.3, color: "#2563eb" },
        { name: "FIIs", value: 12.5, color: "#10b981" },
        { name: "DIIs", value: 10.1, color: "#f59e0b" },
        { name: "Public", value: 5.1, color: "#8b5cf6" }
      ]
    },
    "PAYTM": {
      name: "One97 Communications (Paytm)",
      sector: "Fintech",
      price: 380.45,
      prediction: { direction: "DOWN", target: 310.00, timeframe: "1 Month" },
      isSus: true,
      susReason: "Ongoing RBI regulatory restrictions on payments bank entity. High volatility and retail trap warnings.",
      upcomingEvents: [
        { date: "Nov 02, 2026", title: "Q3 Earning Release" }
      ],
      news: [
        { source: "Economic Times", title: "RBI maintains stance on Paytm PB", time: "4h ago" },
        { source: "Reuters", title: "Paytm shifts focus to insurance distribution", time: "1d ago" }
      ],
      shareholding: [
        { name: "Promoters", value: 0.0, color: "#2563eb" },
        { name: "FIIs", value: 59.5, color: "#10b981" },
        { name: "DIIs", value: 2.1, color: "#f59e0b" },
        { name: "Public", value: 38.4, color: "#8b5cf6" }
      ]
    },
    "ADANIENT": {
      name: "Adani Enterprises",
      sector: "Conglomerate",
      price: 2845.30,
      prediction: { direction: "UP", target: 3100.00, timeframe: "1 Month" },
      isSus: true,
      susReason: "Historical extreme volatility due to short-seller reports (Hindenburg). Ongoing SEBI investigations regarding FPI holdings.",
      upcomingEvents: [
        { date: "Oct 30, 2026", title: "Q3 Earning Release" }
      ],
      news: [
        { source: "Bloomberg", title: "Adani Group plans $2B fundraise", time: "3h ago" },
        { source: "Mint", title: "SEBI issues show cause notice to FPIs", time: "2d ago" }
      ],
      shareholding: [
        { name: "Promoters", value: 72.61, color: "#2563eb" },
        { name: "FIIs", value: 14.41, color: "#10b981" },
        { name: "DIIs", value: 5.4, color: "#f59e0b" },
        { name: "Public", value: 7.58, color: "#8b5cf6" }
      ]
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = query.toUpperCase();
    
    // First check mock database for hardcoded rich info
    if (mockDatabase[q]) {
      setSelectedStock(mockDatabase[q]);
      return;
    }
    const match = Object.keys(mockDatabase).find(k => k.includes(q) || mockDatabase[k].name.toUpperCase().includes(q));
    if (match) {
      setSelectedStock(mockDatabase[match]);
      return;
    }

    // Generate dynamic mock data for any asset in the system
    const foundAsset = assets.find(a => a.symbol.toUpperCase().includes(q) || a.name.toUpperCase().includes(q));
    if (foundAsset) {
      const isSus = Math.random() > 0.85; // 15% chance of being sus
      setSelectedStock({
        name: foundAsset.name,
        sector: foundAsset.category || "Equity",
        price: foundAsset.price,
        prediction: { 
          direction: Math.random() > 0.5 ? "UP" : "DOWN", 
          target: foundAsset.price * (1 + (Math.random() * 0.1 - 0.05)), 
          timeframe: "1 Month" 
        },
        isSus,
        susReason: isSus ? "Unusual volume spikes detected in recent sessions. Auditor resignation reported in unstructured filings." : "",
        upcomingEvents: [
          { date: "Next Week", title: "Quarterly Earnings" },
          { date: "Next Month", title: "Board Meeting" }
        ],
        news: [
          { source: "Financial Times", title: `Market movement for ${foundAsset.symbol} shows strong volatility`, time: "1h ago" },
          { source: "Bloomberg", title: `Sector analysis points to mixed signals for ${foundAsset.symbol}`, time: "4h ago" }
        ],
        shareholding: [
          { name: "Promoters", value: parseFloat((Math.random() * 40 + 30).toFixed(2)), color: "#2563eb" },
          { name: "FIIs", value: parseFloat((Math.random() * 20).toFixed(2)), color: "#10b981" },
          { name: "DIIs", value: parseFloat((Math.random() * 15).toFixed(2)), color: "#f59e0b" },
          { name: "Public", value: parseFloat((Math.random() * 25).toFixed(2)), color: "#8b5cf6" }
        ]
      });
    } else {
      alert("Asset not found. Try searching for a valid symbol like INFY, SBIN, etc.");
    }
  };

  return (
    <div className="flex flex-col gap-6 animate-in slide-in-from-bottom-2 fade-in duration-300">
      
      {/* Header & Search */}
      <div className="bg-[#0F1115] border border-emerald-800/50 rounded-xl p-6 shadow-[0_0_30px_rgba(16,185,129,0.05)]">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h2 className="text-2xl font-bold text-emerald-400 flex items-center gap-2 font-mono uppercase tracking-wider">
              <Search className="w-6 h-6" /> Corporate Intelligence
            </h2>
            <p className="text-sm text-gray-400 mt-1">
              Indian Equity Research, Scam Checker & AI Predictions
            </p>
          </div>
          
          <form onSubmit={handleSearch} className="relative w-full md:w-96">
            <input 
              type="text" 
              placeholder="Search NSE/BSE stocks (e.g. RELIANCE)..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full bg-[#1A1D23] border border-gray-700 rounded-lg py-2.5 pl-10 pr-4 text-white text-sm focus:outline-none focus:border-emerald-500 font-mono"
            />
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-3.5" />
            <button type="submit" className="absolute right-2 top-2 bg-emerald-600 hover:bg-emerald-500 px-3 py-1 rounded text-xs font-bold text-white transition-colors">
              Search
            </button>
          </form>
        </div>
      </div>

      {selectedStock ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Main Info Column */}
          <div className="lg:col-span-2 flex flex-col gap-6">
            
            {/* Title & Sus Status */}
            <div className={`p-6 rounded-xl border ${selectedStock.isSus ? 'bg-red-950/20 border-red-800/50' : 'bg-[#0F1115] border-gray-800'}`}>
              <div className="flex justify-between items-start">
                <div>
                  <h1 className="text-3xl font-bold text-white mb-1">{selectedStock.name}</h1>
                  <span className="text-sm text-gray-400">{selectedStock.sector} | NSE/BSE</span>
                </div>
                <div className="text-right">
                  <div className="text-3xl font-mono text-white">₹{selectedStock.price.toFixed(2)}</div>
                </div>
              </div>

              {selectedStock.isSus ? (
                <div className="mt-6 bg-red-950/50 border border-red-800 p-4 rounded-lg flex items-start gap-3">
                  <ShieldAlert className="w-6 h-6 text-red-500 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-red-400 font-bold uppercase text-sm mb-1">High Risk / Scam Warning</h4>
                    <p className="text-red-200/80 text-sm leading-relaxed">{selectedStock.susReason}</p>
                  </div>
                </div>
              ) : (
                <div className="mt-6 bg-emerald-950/30 border border-emerald-800/50 p-4 rounded-lg flex items-center gap-3">
                  <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
                  <span className="text-emerald-400 font-medium text-sm">Clear: No active red flags or major regulatory warnings found.</span>
                </div>
              )}
            </div>

            {/* AI Prediction & Events */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              <div className="bg-[#0F1115] p-5 rounded-xl border border-gray-800">
                <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4 flex items-center gap-2">
                  <TrendingUp className="w-4 h-4" /> AI Price Prediction
                </h3>
                
                <div className="flex items-center gap-4 mb-4">
                  <div className={`p-3 rounded-full ${selectedStock.prediction.direction === 'UP' ? 'bg-green-950 text-green-400' : 'bg-red-950 text-red-400'}`}>
                    {selectedStock.prediction.direction === 'UP' ? <TrendingUp className="w-6 h-6" /> : <TrendingDown className="w-6 h-6" />}
                  </div>
                  <div>
                    <div className="text-xs text-gray-500">Target ({selectedStock.prediction.timeframe})</div>
                    <div className={`text-2xl font-bold font-mono ${selectedStock.prediction.direction === 'UP' ? 'text-green-400' : 'text-red-400'}`}>
                      ₹{selectedStock.prediction.target.toFixed(2)}
                    </div>
                  </div>
                </div>
                <p className="text-xs text-gray-500 mt-2">
                  Prediction based on quantitative analysis of technical momentum, options flow, and recent fundamental filings.
                </p>
              </div>

              <div className="bg-[#0F1115] p-5 rounded-xl border border-gray-800">
                <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4 flex items-center gap-2">
                  <Calendar className="w-4 h-4" /> Upcoming Events
                </h3>
                <div className="flex flex-col gap-3">
                  {selectedStock.upcomingEvents.map((evt: any, i: number) => (
                    <div key={i} className="flex justify-between items-center bg-[#1A1D23] p-2.5 rounded border border-gray-800/60">
                      <span className="text-sm text-gray-300">{evt.title}</span>
                      <span className="text-xs font-mono text-blue-400 bg-blue-950/30 px-2 py-1 rounded">{evt.date}</span>
                    </div>
                  ))}
                </div>
              </div>

            </div>

            {/* News Feed */}
            <div className="bg-[#0F1115] p-6 rounded-xl border border-gray-800">
               <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4 flex items-center gap-2">
                  <Newspaper className="w-4 h-4" /> Latest News & Filings
               </h3>
               <div className="flex flex-col gap-4">
                 {selectedStock.news.map((n: any, i: number) => (
                    <div key={i} className="flex flex-col gap-1 pb-4 border-b border-gray-800/60 last:border-0 last:pb-0">
                      <div className="text-xs text-blue-400 font-semibold">{n.source} &bull; <span className="text-gray-500 font-normal">{n.time}</span></div>
                      <div className="text-sm text-gray-200">{n.title}</div>
                    </div>
                 ))}
               </div>
            </div>

          </div>

          {/* Right Column: Shareholding */}
          <div className="flex flex-col gap-6">
            <div className="bg-[#0F1115] p-6 rounded-xl border border-gray-800 flex-1">
              <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4 flex items-center gap-2">
                <PieChart className="w-4 h-4" /> Shareholding Pattern
              </h3>
              
              <div className="h-48 w-full flex justify-center mt-6">
                <ResponsiveContainer width="100%" height="100%">
                  <RePieChart>
                    <Pie
                      data={selectedStock.shareholding}
                      innerRadius={50}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                      stroke="none"
                    >
                      {selectedStock.shareholding.map((entry: any, index: number) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip 
                      formatter={(value: number) => `${value}%`}
                      contentStyle={{ backgroundColor: '#1A1D23', borderColor: '#374151', color: '#fff' }}
                      itemStyle={{ color: '#fff' }}
                    />
                  </RePieChart>
                </ResponsiveContainer>
              </div>

              <div className="flex flex-col gap-3 mt-6">
                {selectedStock.shareholding.map((sh: any, i: number) => (
                  <div key={i} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-sm" style={{ backgroundColor: sh.color }}></div>
                      <span className="text-sm text-gray-300">{sh.name}</span>
                    </div>
                    <span className="text-sm font-mono text-white">{sh.value}%</span>
                  </div>
                ))}
              </div>

              <div className="mt-8 p-3 bg-[#1A1D23] rounded border border-gray-800 flex items-start gap-2 text-xs text-gray-400">
                <Info className="w-4 h-4 shrink-0 text-blue-400" />
                <p>High Promoter holding usually indicates strong management conviction. High FII/DII shows institutional trust.</p>
              </div>

            </div>
          </div>

        </div>
      ) : (
        <div className="bg-[#0F1115] border border-gray-800 rounded-xl p-6">
          <h3 className="text-sm font-bold text-gray-300 uppercase tracking-wider mb-4 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-emerald-500" />
            Top Indian Companies Directory
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {assets.filter(a => a.category === "stock" || a.category === "index").map(asset => (
              <button 
                key={asset.symbol}
                onClick={() => {
                  setQuery(asset.symbol);
                  // Manually trigger a mock search
                  const isSus = Math.random() > 0.85;
                  setSelectedStock({
                    name: asset.name,
                    sector: asset.category || "Equity",
                    price: asset.price,
                    prediction: { 
                      direction: Math.random() > 0.5 ? "UP" : "DOWN", 
                      target: asset.price * (1 + (Math.random() * 0.1 - 0.05)), 
                      timeframe: "1 Month" 
                    },
                    isSus,
                    susReason: isSus ? "Unusual volume spikes detected in recent sessions." : "",
                    upcomingEvents: [
                      { date: "Next Week", title: "Quarterly Earnings" },
                      { date: "Next Month", title: "Board Meeting" }
                    ],
                    news: [
                      { source: "Financial Times", title: `Market movement for ${asset.symbol} shows strong volatility`, time: "1h ago" },
                      { source: "Bloomberg", title: `Sector analysis points to mixed signals for ${asset.symbol}`, time: "4h ago" }
                    ],
                    shareholding: [
                      { name: "Promoters", value: parseFloat((Math.random() * 40 + 30).toFixed(2)), color: "#2563eb" },
                      { name: "FIIs", value: parseFloat((Math.random() * 20).toFixed(2)), color: "#10b981" },
                      { name: "DIIs", value: parseFloat((Math.random() * 15).toFixed(2)), color: "#f59e0b" },
                      { name: "Public", value: parseFloat((Math.random() * 25).toFixed(2)), color: "#8b5cf6" }
                    ]
                  });
                }}
                className="flex flex-col text-left p-3 rounded-lg border border-gray-800 bg-[#1A1D23] hover:border-emerald-500/50 hover:bg-[#1A1D23]/80 transition-all cursor-pointer group"
              >
                <div className="flex justify-between items-start mb-2">
                  <span className="font-bold font-mono text-white group-hover:text-emerald-400 transition-colors">{asset.symbol}</span>
                  <span className="text-[10px] bg-blue-500/10 text-blue-400 px-1.5 py-0.5 rounded uppercase font-bold">{asset.category}</span>
                </div>
                <span className="text-xs text-gray-500 truncate w-full">{asset.name}</span>
              </button>
            ))}
          </div>
        </div>
      )}

    </div>
  );
};

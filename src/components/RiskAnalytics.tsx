import React, { useState, useMemo } from "react";
import { D3GaugeChart } from "./D3GaugeChart";
import { 
  ShieldAlert, 
  Info, 
  Sliders 
} from "lucide-react";
import { StockAsset } from "../types";

interface Trade {
  id: string;
  symbol: string;
  direction: "BUY" | "SELL";
  entryPrice: number;
  targetPrice: number;
  stopLoss: number;
  timeframe: string;
  status: "OPEN" | "TARGET_HIT" | "SL_HIT";
  pnl: number;
  timestamp: string;
}

interface RiskAnalyticsProps {
  activeTrades: Trade[];
  demoBalance: number;
  selectedAsset: StockAsset;
  assets: StockAsset[];
  riskExposure?: number; // streamed via WS
}

export const RiskAnalytics: React.FC<RiskAnalyticsProps> = ({
  activeTrades,
  demoBalance,
  selectedAsset,
  assets,
  riskExposure = 0,
}) => {
  // Shock simulation state (percentage change of market)
  const [marketShock, setMarketShock] = useState<number>(0);

  // Dynamic portfolio stats calculation
  const stats = useMemo(() => {
    // Determine base portfolio performance depending on existing trades
    const closedTrades = activeTrades.filter(t => t.status !== "OPEN");
    const openTrades = activeTrades.filter(t => t.status === "OPEN");

    // Standard deviation of returns (volatility)
    let volatility = 12.5; // default portfolio volatility in %
    let baseReturn = 18.2; // default portfolio return in %

    if (closedTrades.length > 0) {
      const tradeReturns = closedTrades.map(t => (t.pnl / t.entryPrice) * 100);
      baseReturn = tradeReturns.reduce((a, b) => a + b, 0) / tradeReturns.length;
      if (tradeReturns.length > 1) {
        const mean = baseReturn;
        const variance = tradeReturns.reduce((sum, r) => sum + Math.pow(r - mean, 2), 0) / (tradeReturns.length - 1);
        volatility = Math.max(5.0, Math.sqrt(variance));
      }
    } else {
      // Base off selected asset performance
      baseReturn = selectedAsset.performance?.return1y || 15.0;
      // High-low spread approximation for volatility
      const spread = selectedAsset.performance ? (selectedAsset.performance.high52w - selectedAsset.performance.low52w) / selectedAsset.price : 0.25;
      volatility = Math.max(8.0, spread * 100 * 0.4);
    }

    // Apply market shock to returns and volatility
    // A negative market shock decreases returns and increases volatility
    const simulatedReturn = Math.max(-45.0, baseReturn + marketShock * 1.2);
    const simulatedVolatility = Math.max(3.0, volatility * (1 + Math.abs(marketShock) * 0.03));

    // Risk-Free Rate (e.g. 5%)
    const riskFreeRate = 5.0;

    // Sharpe Ratio = (Simulated Return - Risk Free Rate) / Simulated Volatility
    let sharpeRatio = (simulatedReturn - riskFreeRate) / simulatedVolatility;
    if (sharpeRatio < -1.0) sharpeRatio = -1.0;

    // Maximum Drawdown estimation
    // Higher volatility and negative shocks lead to larger drawdowns
    let baseMaxDrawdown = 14.8; // default drawdown in %
    if (openTrades.length > 0) {
      const negativePnlCount = openTrades.filter(t => t.pnl < 0).length;
      baseMaxDrawdown += negativePnlCount * 4.5;
    }
    const simulatedMaxDrawdown = Math.max(
      1.5,
      Math.min(75.0, baseMaxDrawdown + (marketShock < 0 ? Math.abs(marketShock) * 1.5 : -marketShock * 0.3))
    );

    // Value at Risk (VaR) 95% 1-day (VaR = Portfolio Value * (Mean - 1.65 * Volatility))
    const var95 = (1.65 * (simulatedVolatility / Math.sqrt(252))).toFixed(2);

    // Beta against benchmark (approximated)
    const beta = (0.85 + (selectedAsset.category === "crypto" ? 0.65 : selectedAsset.category === "stock" ? 0.15 : -0.2)).toFixed(2);

    return {
      sharpeRatio,
      maxDrawdown: simulatedMaxDrawdown,
      volatility: simulatedVolatility,
      annualReturn: simulatedReturn,
      var95,
      beta,
      riskFreeRate,
    };
  }, [activeTrades, selectedAsset, marketShock]);

  return (
    <div className="space-y-6">
      {/* Risk Alert Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gray-800 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-indigo-400" />
            <h2 className="text-xl font-bold text-white tracking-tight">Portfolio Risk & Capital Analytics Suite</h2>
          </div>
          <p className="text-xs text-gray-400 mt-1 font-sans">
            Institutional-grade stress-testing, real-time Sharpe calculations, and volatility exposure channels.
          </p>
        </div>
      </div>

      {/* D3 Gauge Charts Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <D3GaugeChart
          value={stats.sharpeRatio}
          min={-1.0}
          max={4.0}
          title="Sharpe Ratio (Risk-Adjusted Return)"
          unit=""
          type="sharpe"
        />
        <D3GaugeChart
          value={stats.maxDrawdown}
          min={0}
          max={60}
          title="Maximum Drawdown (Peak to Trough)"
          unit="%"
          type="drawdown"
        />
      </div>

      {/* Stress Testing & Simulation Panel */}
      <div className="bg-[#14171C] border border-gray-800 rounded-lg p-5">
        <div className="flex items-center gap-2 mb-4">
          <Sliders className="w-4 h-4 text-indigo-400" />
          <h3 className="text-sm font-bold text-white">Interactive Market Stress Testing (Macro Shock Simulator)</h3>
        </div>

        <p className="text-xs text-gray-400 mb-6 leading-relaxed font-sans">
          Drag the slider to simulate a sudden macro-economic shift. Watch the portfolio's Sharpe ratio degrade or expand in response to capital volatility shocks.
        </p>

        <div className="space-y-4">
          <div className="flex justify-between text-xs font-mono">
            <span className="text-red-400 font-bold">Severe Bear Shock (-25%)</span>
            <span className={`font-extrabold ${marketShock === 0 ? "text-gray-400" : marketShock > 0 ? "text-green-400" : "text-red-400"}`}>
              {marketShock === 0 ? "Neutral Market" : `${marketShock > 0 ? "+" : ""}${marketShock}% Shock`}
            </span>
            <span className="text-emerald-400 font-bold">Strong Bull Shock (+25%)</span>
          </div>

          <div className="flex items-center gap-4">
            <span className="text-[10px] font-mono text-gray-500">-25%</span>
            <input
              type="range"
              min="-25"
              max="25"
              step="1"
              value={marketShock}
              onChange={(e) => setMarketShock(Number(e.target.value))}
              className="w-full h-1.5 bg-gray-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
            />
            <span className="text-[10px] font-mono text-gray-500">+25%</span>
          </div>

          <div className="flex justify-end">
            <button
              onClick={() => setMarketShock(0)}
              className="text-[10px] text-gray-400 hover:text-white bg-gray-800/50 hover:bg-gray-800 border border-gray-700/50 px-2.5 py-1 rounded transition font-mono select-none cursor-pointer"
            >
              Reset to Base Scenario
            </button>
          </div>
        </div>
      </div>

      {/* Detailed Risk Parameters */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="bg-[#0F1115] border border-gray-800/80 p-4 rounded-lg flex flex-col justify-between">
          <div>
            <div className="text-[10px] text-gray-500 uppercase font-bold font-mono">Expected Annual Return</div>
            <div className="text-lg font-bold font-mono text-white mt-1">
              {stats.annualReturn.toFixed(2)}%
            </div>
          </div>
          <p className="text-[10px] text-gray-500 mt-2 font-sans">
            Simulated portfolio annual rate of compound returns.
          </p>
        </div>

        <div className="bg-[#0F1115] border border-gray-800/80 p-4 rounded-lg flex flex-col justify-between">
          <div>
            <div className="text-[10px] text-gray-500 uppercase font-bold font-mono">Annualized Volatility</div>
            <div className="text-lg font-bold font-mono text-white mt-1">
              {stats.volatility.toFixed(2)}%
            </div>
          </div>
          <p className="text-[10px] text-gray-500 mt-2 font-sans">
            Portfolio standard deviation over annual trading intervals.
          </p>
        </div>

        <div className="bg-[#0F1115] border border-gray-800/80 p-4 rounded-lg flex flex-col justify-between">
          <div>
            <div className="text-[10px] text-gray-500 uppercase font-bold font-mono">1-Day Value at Risk (VaR 95%)</div>
            <div className="text-lg font-bold font-mono text-red-400 mt-1">
              {stats.var95}%
            </div>
          </div>
          <p className="text-[10px] text-gray-500 mt-2 font-sans">
            Maximum expected capital loss with 95% statistical confidence.
          </p>
        </div>

        <div className="bg-[#0F1115] border border-gray-800/80 p-4 rounded-lg flex flex-col justify-between">
          <div>
            <div className="text-[10px] text-gray-500 uppercase font-bold font-mono">Portfolio Beta vs Benchmark</div>
            <div className="text-lg font-bold font-mono text-indigo-400 mt-1">
              {stats.beta}
            </div>
          </div>
          <p className="text-[10px] text-gray-500 mt-2 font-sans">
            Sensitivity of the portfolio relative to standard market index volatility.
          </p>
        </div>

        <div className="bg-[#0F1115] border border-gray-800/80 p-4 rounded-lg flex flex-col justify-between">
          <div>
            <div className="text-[10px] text-gray-500 uppercase font-bold font-mono">System Risk-Free Yield</div>
            <div className="text-lg font-bold font-mono text-gray-300 mt-1">
              {stats.riskFreeRate.toFixed(1)}%
            </div>
          </div>
          <p className="text-[10px] text-gray-500 mt-2 font-sans">
            Yield derived from high-quality short-term government paper.
          </p>
        </div>

        <div className="bg-[#0F1115] border border-gray-800/80 p-4 rounded-lg flex flex-col justify-between">
          <div>
            <div className="text-[10px] text-gray-500 uppercase font-bold font-mono">Current Asset Under Management (AUM)</div>
            <div className="text-lg font-bold font-mono text-emerald-400 mt-1">
              ₹{demoBalance.toLocaleString()}
            </div>
          </div>
          <p className="text-[10px] text-gray-500 mt-2 font-sans">
            Total active paper capital available for margin trading.
          </p>
        </div>
        
        <div className="bg-[#0F1115] border border-gray-800/80 p-4 rounded-lg flex flex-col justify-between border-l-2 border-l-red-500/50">
          <div>
            <div className="text-[10px] text-gray-500 uppercase font-bold font-mono">Live Risk Exposure</div>
            <div className="text-lg font-bold font-mono text-orange-400 mt-1 animate-pulse">
              ₹{riskExposure.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </div>
          </div>
          <p className="text-[10px] text-gray-500 mt-2 font-sans">
            Real-time capital currently deployed across all active high-frequency trades.
          </p>
        </div>
      </div>

      {/* Info Warning Footnote */}
      <div className="bg-blue-950/20 border border-blue-800/30 p-3.5 rounded-lg flex gap-3 items-start">
        <Info className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
        <div className="text-[11px] text-gray-400 leading-relaxed font-sans">
          <span className="font-bold text-gray-200">Risk Methodology Note:</span> This quantitative risk assessment suite employs an annualized mean-variance framework based on historic multi-session asset channels. Calculations simulate high-frequency asset volatility and derive standard risk factors using Gaussian statistical distribution channels. Ensure strict margin parameters are maintained.
        </div>
      </div>
    </div>
  );
};

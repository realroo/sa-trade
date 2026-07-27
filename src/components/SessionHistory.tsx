import React, { useState } from 'react';
import { ChevronDown, ChevronUp, History, ShieldAlert, CheckCircle2 } from 'lucide-react';

export interface TradeLog {
  id: string;
  symbol: string;
  type: string;
  time: string;
  price: number;
  exitPrice: number;
  capitalUsed: number;
  quantity: number;
  strategy: string;
  riskLevel: string;
  pnl: number;
  slippage: number;
  fee: number;
  note?: string;
}

export interface SessionData {
  sessionId: string;
  startTime: number;
  endTime: number;
  initialCapital: number;
  finalCapital: number;
  netPnL: number;
  totalTrades: number;
  winRate: number;
  terminationReason: string;
  tradeLogs: TradeLog[];
}

export function SessionHistory({ sessions }: { sessions: SessionData[] }) {
  const [expandedSession, setExpandedSession] = useState<string | null>(null);

  if (!sessions || sessions.length === 0) {
    return (
      <div className="bg-[#14171C] border border-gray-800 rounded-lg p-5 flex flex-col items-center justify-center min-h-[200px] text-gray-500 font-mono">
        <History className="w-8 h-8 mb-3 opacity-20" />
        <div>No Past Sessions Recorded</div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {sessions.map((session) => (
        <div key={session.sessionId} className="bg-[#0A0B0D] border border-gray-800 rounded-lg overflow-hidden font-mono">
          <div 
            className="p-4 flex items-center justify-between cursor-pointer hover:bg-gray-800/30 transition-colors"
            onClick={() => setExpandedSession(expandedSession === session.sessionId ? null : session.sessionId)}
          >
            <div className="flex flex-col gap-1 w-1/4">
              <div className="text-xs text-gray-400">SESSION ID</div>
              <div className="text-sm font-bold text-white uppercase">{session.sessionId}</div>
              <div className="text-[10px] text-gray-500">
                {new Date(session.startTime).toLocaleString()} - {new Date(session.endTime).toLocaleTimeString()}
              </div>
            </div>
            
            <div className="flex flex-col gap-1 w-1/4">
              <div className="text-xs text-gray-400">NET PNL</div>
              <div className={`text-sm font-bold ${session.netPnL >= 0 ? "text-green-400" : "text-red-400"}`}>
                {session.netPnL >= 0 ? "+" : "-"}${Math.abs(session.netPnL).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </div>
            </div>

            <div className="flex flex-col gap-1 w-1/4">
              <div className="text-xs text-gray-400">WIN RATE</div>
              <div className="text-sm font-bold text-blue-400">
                {session.winRate.toFixed(1)}% <span className="text-[10px] text-gray-500">({session.totalTrades} trades)</span>
              </div>
            </div>

            <div className="flex items-center gap-4 w-1/4 justify-end">
              <div className={`text-[10px] px-2 py-1 rounded border flex items-center gap-1 ${
                session.terminationReason.includes("Circuit Breaker") 
                  ? "bg-red-500/10 text-red-400 border-red-500/30" 
                  : session.terminationReason.includes("Stopped")
                    ? "bg-gray-500/10 text-gray-400 border-gray-500/30"
                    : "bg-green-500/10 text-green-400 border-green-500/30"
              }`}>
                {session.terminationReason.includes("Circuit Breaker") ? <ShieldAlert className="w-3 h-3" /> : <CheckCircle2 className="w-3 h-3" />}
                {session.terminationReason}
              </div>
              {expandedSession === session.sessionId ? <ChevronUp className="w-4 h-4 text-gray-500" /> : <ChevronDown className="w-4 h-4 text-gray-500" />}
            </div>
          </div>
          
          {expandedSession === session.sessionId && (
            <div className="bg-[#14171C] border-t border-gray-800 p-4">
              <div className="text-xs font-bold text-gray-400 mb-3 uppercase tracking-wider">Session Trade Logs</div>
              <div className="space-y-2 max-h-64 overflow-y-auto custom-scrollbar pr-2">
                {session.tradeLogs.length === 0 ? (
                  <div className="text-xs text-gray-500 py-4 text-center">No trades executed in this session.</div>
                ) : (
                  session.tradeLogs.map((t, idx) => (
                    <div key={idx} className="flex items-center justify-between bg-[#0A0B0D] p-3 rounded border border-gray-800 text-xs">
                      <div className="flex items-center gap-3 w-[25%]">
                        <div className={`w-2 h-2 rounded-full ${t.type === "BUY" ? "bg-green-500" : "bg-red-500"}`}></div>
                        <div>
                          <div className="text-white font-bold">{t.symbol} <span className={t.type === "BUY" ? "text-green-400" : "text-red-400"}>{t.type}</span></div>
                          <div className="text-[10px] text-gray-500">{t.time}</div>
                        </div>
                      </div>
                      <div className="w-[35%] text-left">
                        <div className="text-[10px] text-gray-400">In: ${t.price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
                        <div className="text-[10px] text-gray-400">Out: ${t.exitPrice.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
                      </div>
                      <div className="w-[25%] text-left">
                        <div className={`text-[10px] font-bold ${t.pnl >= 0 ? "text-green-400" : "text-red-400"}`}>
                          PnL: {t.pnl >= 0 ? "+" : "-"}${Math.abs(t.pnl).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </div>
                        <div className="text-[9px] text-gray-500 truncate max-w-[120px]" title={t.note}>{t.note || "-"}</div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

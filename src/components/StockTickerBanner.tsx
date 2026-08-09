import React from "react";
import { motion } from "motion/react";
import { Play, Pause, Zap, Activity } from "lucide-react";
import { Stock, PriceDirection } from "../types";
import { formatCurrency, formatPercent } from "../utils/stockEngine";

interface StockTickerBannerProps {
  stocks: Stock[];
  selectedStock: Stock;
  onSelectStock: (stock: Stock) => void;
  isStreaming: boolean;
  onToggleStreaming: () => void;
  tickInterval: number;
  onChangeTickInterval: (ms: number) => void;
  onTriggerVolatility: () => void;
  lastTickEvent?: { symbol: string; direction: PriceDirection } | null;
}

export const StockTickerBanner: React.FC<StockTickerBannerProps> = ({
  stocks,
  selectedStock,
  onSelectStock,
  isStreaming,
  onToggleStreaming,
  tickInterval,
  onChangeTickInterval,
  onTriggerVolatility,
  lastTickEvent,
}) => {
  return (
    <div id="stock-ticker-banner" className="w-full bg-slate-950 border-b border-slate-800 text-slate-300 py-2 px-3 flex flex-wrap items-center justify-between gap-2 text-xs select-none">
      {/* Ticker Stream Container */}
      <div className="flex-1 overflow-x-auto no-scrollbar flex items-center space-x-4 py-0.5">
        <div className="flex items-center space-x-2 shrink-0 border-r border-slate-800 pr-3">
          <span className="relative flex h-2.5 w-2.5">
            {isStreaming && (
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            )}
            <span className={`relative inline-flex rounded-full h-2.5 w-2.5 ${isStreaming ? "bg-emerald-500" : "bg-amber-500"}`}></span>
          </span>
          <span className="font-semibold text-slate-200 tracking-wider text-[11px] uppercase">
            {isStreaming ? "LIVE TICKER" : "PAUSED"}
          </span>
        </div>

        {/* Stock Items Horizontal List */}
        <div className="flex items-center space-x-3 shrink-0">
          {stocks.map((s) => {
            const isSelected = s.symbol === selectedStock.symbol;
            const isUp = s.changePercent >= 0;
            const isFlashing = lastTickEvent?.symbol === s.symbol;

            return (
              <button
                key={s.symbol}
                onClick={() => onSelectStock(s)}
                id={`ticker-item-${s.symbol}`}
                className={`group flex items-center space-x-2 px-2.5 py-1 rounded-md transition-all border ${
                  isSelected
                    ? "bg-slate-800 border-indigo-500/60 shadow-sm"
                    : "bg-slate-900/60 hover:bg-slate-800/80 border-slate-800/60"
                } ${
                  isFlashing
                    ? lastTickEvent?.direction === "up"
                      ? "bg-emerald-500/20 border-emerald-500/50"
                      : "bg-rose-500/20 border-rose-500/50"
                    : ""
                }`}
              >
                <span className="font-bold text-slate-100 group-hover:text-indigo-400 transition-colors">
                  {s.symbol}
                </span>

                <motion.span
                  key={`${s.symbol}-${s.price}`}
                  initial={{ scale: isFlashing ? 1.15 : 1 }}
                  animate={{ scale: 1 }}
                  className="font-mono font-medium text-slate-200"
                >
                  {formatCurrency(s.price)}
                </motion.span>

                <span
                  className={`font-mono font-semibold text-[11px] ${
                    isUp ? "text-emerald-400" : "text-rose-400"
                  }`}
                >
                  {formatPercent(s.changePercent)}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Stream Controls */}
      <div className="flex items-center space-x-2 shrink-0 border-l border-slate-800 pl-3">
        {/* Play / Pause Toggle */}
        <button
          onClick={onToggleStreaming}
          id="toggle-stream-btn"
          title={isStreaming ? "Pause Live Prices" : "Resume Live Prices"}
          className={`p-1.5 rounded-md flex items-center space-x-1 font-medium transition-colors border ${
            isStreaming
              ? "bg-emerald-950/60 text-emerald-400 border-emerald-800/50 hover:bg-emerald-900/50"
              : "bg-amber-950/60 text-amber-400 border-amber-800/50 hover:bg-amber-900/50"
          }`}
        >
          {isStreaming ? <Pause size={13} /> : <Play size={13} />}
          <span className="hidden sm:inline text-[11px]">{isStreaming ? "Pause" : "Live"}</span>
        </button>

        {/* Speed Selector */}
        <div className="hidden md:flex items-center space-x-1 bg-slate-900 border border-slate-800 rounded-md p-0.5 text-[11px]">
          {[1000, 2000, 5000].map((ms) => (
            <button
              key={ms}
              onClick={() => onChangeTickInterval(ms)}
              className={`px-2 py-0.5 rounded ${
                tickInterval === ms
                  ? "bg-indigo-600 text-white font-semibold"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              {ms / 1000}s
            </button>
          ))}
        </div>

        {/* Instant Volatility Spike Button */}
        <button
          onClick={onTriggerVolatility}
          id="trigger-volatility-btn"
          title="Simulate Market Volatility Pulse"
          className="p-1.5 bg-indigo-950/70 hover:bg-indigo-900 text-indigo-300 border border-indigo-800/60 rounded-md flex items-center space-x-1 transition-all"
        >
          <Zap size={13} className="text-indigo-400 fill-indigo-400/30 animate-pulse" />
          <span className="hidden lg:inline text-[11px] font-medium">Vol Pulse</span>
        </button>
      </div>
    </div>
  );
};

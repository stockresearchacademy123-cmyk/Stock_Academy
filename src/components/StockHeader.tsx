import React from "react";
import { Star, Sparkles, Scale, ArrowUpRight, ArrowDownRight, Layers, DollarSign } from "lucide-react";
import { Stock, PriceDirection } from "../types";
import { PriceFlashBadge } from "./PriceFlashBadge";
import { formatCurrency, formatLargeNumber, formatVolume, formatPercent } from "../utils/stockEngine";

interface StockHeaderProps {
  stock: Stock;
  isWatchlisted: boolean;
  onToggleWatchlist: (symbol: string) => void;
  onOpenTradeModal: (stock: Stock) => void;
  onOpenCompareModal: (stock: Stock) => void;
  onOpenAiInsights: (stock: Stock) => void;
  lastTickEvent?: { symbol: string; direction: PriceDirection } | null;
}

export const StockHeader: React.FC<StockHeaderProps> = ({
  stock,
  isWatchlisted,
  onToggleWatchlist,
  onOpenTradeModal,
  onOpenCompareModal,
  onOpenAiInsights,
  lastTickEvent,
}) => {
  const isUp = stock.changePercent >= 0;
  const dayRangePercent = Math.min(
    100,
    Math.max(
      0,
      ((stock.price - stock.low24h) / (stock.high24h - stock.low24h || 1)) * 100
    )
  );

  return (
    <div id="stock-header-card" className="w-full bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl relative overflow-hidden backdrop-blur-md">
      {/* Background Accent Gradient */}
      <div
        className={`absolute top-0 right-0 w-96 h-96 rounded-full blur-3xl opacity-10 pointer-events-none transition-all duration-700 ${
          isUp ? "bg-emerald-500" : "bg-rose-500"
        }`}
      />

      <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        {/* Left Side: Stock Identity & Live Price */}
        <div className="space-y-3">
          <div className="flex items-center space-x-3 flex-wrap gap-y-2">
            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-white flex items-center gap-2">
              {stock.symbol}
              <span className="text-lg md:text-xl font-normal text-slate-400">
                {stock.name}
              </span>
            </h1>

            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-800 text-indigo-300 border border-indigo-500/30">
              {stock.sector}
            </span>

            <button
              onClick={() => onToggleWatchlist(stock.symbol)}
              id="watchlist-toggle-btn"
              className={`p-1.5 rounded-lg border transition-all ${
                isWatchlisted
                  ? "bg-amber-500/20 border-amber-500/50 text-amber-400"
                  : "bg-slate-800/80 border-slate-700 text-slate-400 hover:text-amber-300"
              }`}
              title={isWatchlisted ? "Remove from Watchlist" : "Add to Watchlist"}
            >
              <Star size={18} className={isWatchlisted ? "fill-amber-400" : ""} />
            </button>
          </div>

          {/* Main Animated Price Flash Badge */}
          <div className="flex items-baseline space-x-4 flex-wrap gap-y-2">
            <PriceFlashBadge
              price={stock.price}
              change={stock.change}
              changePercent={stock.changePercent}
              direction={lastTickEvent?.symbol === stock.symbol ? lastTickEvent.direction : undefined}
              size="xl"
              id="main-price-badge"
            />

            <div className="text-sm font-mono text-slate-400">
              Prev Close:{" "}
              <span className="text-slate-200 font-semibold">{formatCurrency(stock.previousClose)}</span>
            </div>
          </div>
        </div>

        {/* Right Side: Quick Trade & Interactive Actions */}
        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
          <button
            onClick={() => onOpenTradeModal(stock)}
            id="open-trade-modal-btn"
            className="px-4 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 font-bold rounded-xl shadow-lg shadow-emerald-500/20 hover:shadow-emerald-500/30 transition-all flex items-center space-x-2 text-sm"
          >
            <DollarSign size={18} />
            <span>Trade / Order</span>
          </button>

          <button
            onClick={() => onOpenAiInsights(stock)}
            id="open-ai-insights-btn"
            className="px-4 py-2.5 bg-indigo-600/90 hover:bg-indigo-500 text-white font-semibold rounded-xl shadow-md border border-indigo-400/30 transition-all flex items-center space-x-2 text-sm"
          >
            <Sparkles size={16} className="text-indigo-200" />
            <span>AI Market Report</span>
          </button>

          <button
            onClick={() => onOpenCompareModal(stock)}
            id="open-compare-modal-btn"
            className="px-3.5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-medium rounded-xl transition-all flex items-center space-x-1.5 text-sm"
          >
            <Scale size={16} />
            <span className="hidden sm:inline">Compare</span>
          </button>
        </div>
      </div>

      {/* Fundamentals & Day Range Bar Grid */}
      <div className="mt-5 pt-4 border-t border-slate-800/80 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4 text-xs">
        {/* Day Range Bar */}
        <div className="col-span-2 space-y-1">
          <div className="flex justify-between text-slate-400 text-[11px] font-medium">
            <span>Day Low: {formatCurrency(stock.low24h)}</span>
            <span>Day High: {formatCurrency(stock.high24h)}</span>
          </div>
          <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden relative">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                isUp ? "bg-emerald-500" : "bg-rose-500"
              }`}
              style={{ width: `${dayRangePercent}%` }}
            />
          </div>
        </div>

        {/* Market Cap */}
        <div className="bg-slate-950/40 p-2.5 rounded-lg border border-slate-800/60">
          <div className="text-slate-400 text-[11px]">Market Cap</div>
          <div className="font-semibold text-slate-100 font-mono text-sm mt-0.5">
            {formatLargeNumber(stock.marketCap)}
          </div>
        </div>

        {/* P/E Ratio */}
        <div className="bg-slate-950/40 p-2.5 rounded-lg border border-slate-800/60">
          <div className="text-slate-400 text-[11px]">P/E Ratio</div>
          <div className="font-semibold text-slate-100 font-mono text-sm mt-0.5">
            {stock.peRatio > 0 ? stock.peRatio.toFixed(1) : "N/A"}
          </div>
        </div>

        {/* Volume */}
        <div className="bg-slate-950/40 p-2.5 rounded-lg border border-slate-800/60">
          <div className="text-slate-400 text-[11px]">24h Volume</div>
          <div className="font-semibold text-slate-100 font-mono text-sm mt-0.5">
            {formatVolume(stock.volume)}
          </div>
        </div>

        {/* 52-W High/Low */}
        <div className="bg-slate-950/40 p-2.5 rounded-lg border border-slate-800/60">
          <div className="text-slate-400 text-[11px]">52-W Range</div>
          <div className="font-semibold text-slate-100 font-mono text-xs mt-0.5">
            ${stock.week52Low} - ${stock.week52High}
          </div>
        </div>
      </div>
    </div>
  );
};

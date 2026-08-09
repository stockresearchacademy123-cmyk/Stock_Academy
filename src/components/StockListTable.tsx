import React, { useState } from "react";
import { Search, Star, ArrowUpDown, Filter, TrendingUp, TrendingDown, DollarSign } from "lucide-react";
import { Stock, PriceDirection } from "../types";
import { PriceFlashBadge } from "./PriceFlashBadge";
import { formatLargeNumber, formatVolume } from "../utils/stockEngine";

interface StockListTableProps {
  stocks: Stock[];
  selectedStock: Stock;
  onSelectStock: (stock: Stock) => void;
  watchlistSymbols: string[];
  onToggleWatchlist: (symbol: string) => void;
  onOpenTradeModal: (stock: Stock) => void;
  lastTickEvent?: { symbol: string; direction: PriceDirection } | null;
}

type CategoryTab = "all" | "watchlist" | "gainers" | "losers" | "tech" | "crypto" | "finance";

export const StockListTable: React.FC<StockListTableProps> = ({
  stocks,
  selectedStock,
  onSelectStock,
  watchlistSymbols,
  onToggleWatchlist,
  onOpenTradeModal,
  lastTickEvent,
}) => {
  const [search, setSearch] = useState<string>("");
  const [activeTab, setActiveTab] = useState<CategoryTab>("all");
  const [sortBy, setSortBy] = useState<"marketCap" | "price" | "changePercent" | "volume">("marketCap");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");

  // Filtering Logic
  let filtered = stocks.filter((s) => {
    const matchesSearch =
      s.symbol.toLowerCase().includes(search.toLowerCase()) ||
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.sector.toLowerCase().includes(search.toLowerCase());

    if (!matchesSearch) return false;

    if (activeTab === "watchlist") return watchlistSymbols.includes(s.symbol);
    if (activeTab === "gainers") return s.changePercent > 0;
    if (activeTab === "losers") return s.changePercent < 0;
    if (activeTab === "tech") return s.sector.toLowerCase().includes("tech");
    if (activeTab === "crypto") return s.sector.toLowerCase().includes("crypto");
    if (activeTab === "finance") return s.sector.toLowerCase().includes("financial");

    return true;
  });

  // Sorting Logic
  filtered.sort((a, b) => {
    let valA = a[sortBy];
    let valB = b[sortBy];
    if (valA < valB) return sortOrder === "asc" ? -1 : 1;
    if (valA > valB) return sortOrder === "asc" ? 1 : -1;
    return 0;
  });

  const handleSortToggle = (field: typeof sortBy) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortBy(field);
      setSortOrder("desc");
    }
  };

  return (
    <div id="stock-list-table-container" className="w-full bg-slate-900 border border-slate-800 rounded-2xl p-4 md:p-6 shadow-xl space-y-4">
      {/* Header & Category Tabs */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            Market Directory & Live Quotes
          </h2>
          <p className="text-xs text-slate-400">
            Real-time streaming prices with tick trend animations
          </p>
        </div>

        {/* Category Tabs */}
        <div className="flex bg-slate-950 p-1 rounded-xl border border-slate-800 overflow-x-auto no-scrollbar text-xs">
          {[
            { id: "all", label: "All Assets" },
            { id: "watchlist", label: `Watchlist (${watchlistSymbols.length})` },
            { id: "gainers", label: "Top Gainers" },
            { id: "losers", label: "Top Losers" },
            { id: "tech", label: "Tech" },
            { id: "crypto", label: "Crypto" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as CategoryTab)}
              id={`tab-btn-${tab.id}`}
              className={`px-3 py-1.5 rounded-lg font-medium whitespace-nowrap transition-all ${
                activeTab === tab.id
                  ? "bg-indigo-600 text-white shadow-md font-semibold"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Search Input Bar & Sorting Controls */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-slate-950 p-2.5 rounded-xl border border-slate-800">
        <div className="relative w-full sm:w-80">
          <Search size={16} className="absolute left-3 top-2.5 text-slate-500" />
          <input
            type="text"
            placeholder="Search stock symbol, company, or sector..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            id="stock-search-input"
            className="w-full bg-slate-900 border border-slate-800 rounded-lg pl-9 pr-3 py-1.5 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
          />
        </div>

        <div className="flex items-center space-x-2 text-xs text-slate-400 w-full sm:w-auto justify-end">
          <span>Sort:</span>
          <button
            onClick={() => handleSortToggle("marketCap")}
            className={`px-2.5 py-1 rounded-lg border text-xs font-mono transition-colors ${
              sortBy === "marketCap"
                ? "bg-indigo-600/30 border-indigo-500 text-indigo-300"
                : "border-slate-800 text-slate-400 hover:text-slate-200"
            }`}
          >
            Market Cap
          </button>

          <button
            onClick={() => handleSortToggle("changePercent")}
            className={`px-2.5 py-1 rounded-lg border text-xs font-mono transition-colors ${
              sortBy === "changePercent"
                ? "bg-indigo-600/30 border-indigo-500 text-indigo-300"
                : "border-slate-800 text-slate-400 hover:text-slate-200"
            }`}
          >
            24h Change %
          </button>
        </div>
      </div>

      {/* Stocks Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="border-b border-slate-800 text-slate-400 font-medium">
              <th className="py-3 px-3">Asset</th>
              <th className="py-3 px-3">Live Price & Trend</th>
              <th className="py-3 px-3 hidden md:table-cell">Market Cap</th>
              <th className="py-3 px-3 hidden lg:table-cell">24h Volume</th>
              <th className="py-3 px-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-8 text-center text-slate-500">
                  No stocks match the selected criteria.
                </td>
              </tr>
            ) : (
              filtered.map((s) => {
                const isSelected = s.symbol === selectedStock.symbol;
                const isWatchlisted = watchlistSymbols.includes(s.symbol);
                const isTickActive = lastTickEvent?.symbol === s.symbol;

                return (
                  <tr
                    key={s.symbol}
                    id={`stock-row-${s.symbol}`}
                    className={`group hover:bg-slate-800/50 transition-colors ${
                      isSelected ? "bg-slate-800/80 border-l-4 border-indigo-500" : ""
                    }`}
                  >
                    {/* Symbol & Name */}
                    <td className="py-3 px-3">
                      <div className="flex items-center space-x-2.5">
                        <button
                          onClick={() => onToggleWatchlist(s.symbol)}
                          className="text-slate-600 hover:text-amber-400 transition-colors"
                        >
                          <Star
                            size={15}
                            className={isWatchlisted ? "fill-amber-400 text-amber-400" : ""}
                          />
                        </button>
                        <div
                          onClick={() => onSelectStock(s)}
                          className="cursor-pointer"
                        >
                          <div className="font-bold text-slate-100 group-hover:text-indigo-400 transition-colors flex items-center gap-1.5">
                            {s.symbol}
                            <span className="text-[10px] font-normal px-1.5 py-0.5 rounded bg-slate-800 text-slate-400 border border-slate-700/50">
                              {s.sector}
                            </span>
                          </div>
                          <div className="text-[11px] text-slate-400 line-clamp-1">
                            {s.name}
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* Animated Price Flash Badge */}
                    <td className="py-3 px-3">
                      <PriceFlashBadge
                        price={s.price}
                        change={s.change}
                        changePercent={s.changePercent}
                        direction={isTickActive ? lastTickEvent.direction : undefined}
                        size="md"
                        id={`table-price-${s.symbol}`}
                      />
                    </td>

                    {/* Market Cap */}
                    <td className="py-3 px-3 hidden md:table-cell font-mono text-slate-300">
                      {formatLargeNumber(s.marketCap)}
                    </td>

                    {/* Volume */}
                    <td className="py-3 px-3 hidden lg:table-cell font-mono text-slate-400">
                      {formatVolume(s.volume)}
                    </td>

                    {/* Actions */}
                    <td className="py-3 px-3 text-right">
                      <div className="flex items-center justify-end space-x-2">
                        <button
                          onClick={() => onSelectStock(s)}
                          id={`view-chart-btn-${s.symbol}`}
                          className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-lg text-[11px] font-medium transition-colors"
                        >
                          Chart
                        </button>
                        <button
                          onClick={() => onOpenTradeModal(s)}
                          id={`quick-trade-btn-${s.symbol}`}
                          className="p-1.5 bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-400 border border-emerald-500/30 rounded-lg transition-colors"
                          title="Quick Trade"
                        >
                          <DollarSign size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

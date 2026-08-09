import React, { useState } from "react";
import { DollarSign, Wallet, ArrowUpRight, ArrowDownRight, RefreshCw, ShoppingCart, History, ShieldCheck } from "lucide-react";
import { Stock, TradeOrder, PortfolioHolding } from "../types";
import { formatCurrency, formatPercent } from "../utils/stockEngine";

interface PaperTradingPanelProps {
  selectedStock: Stock;
  stocks: Stock[];
  cashBalance: number;
  holdings: PortfolioHolding[];
  orders: TradeOrder[];
  onExecuteTrade: (
    symbol: string,
    type: "BUY" | "SELL",
    shares: number,
    executionPrice: number
  ) => void;
  onResetPortfolio: () => void;
  isOpenModal?: boolean;
  onCloseModal?: () => void;
}

export const PaperTradingPanel: React.FC<PaperTradingPanelProps> = ({
  selectedStock,
  stocks,
  cashBalance,
  holdings,
  orders,
  onExecuteTrade,
  onResetPortfolio,
  isOpenModal = false,
  onCloseModal,
}) => {
  const [activeTab, setActiveTab] = useState<"trade" | "holdings" | "history">("trade");
  const [tradeSymbol, setTradeSymbol] = useState<string>(selectedStock.symbol);
  const [tradeType, setTradeType] = useState<"BUY" | "SELL">("BUY");
  const [sharesInput, setSharesInput] = useState<string>("10");

  const targetStock = stocks.find((s) => s.symbol === tradeSymbol) || selectedStock;
  const numShares = Math.max(1, parseInt(sharesInput) || 0);
  const totalCost = numShares * targetStock.price;

  // Existing holding for this symbol
  const existingHolding = holdings.find((h) => h.symbol === targetStock.symbol);

  // Portfolio Total Value Calculation
  const holdingsValue = holdings.reduce((sum, h) => {
    const currentStock = stocks.find((s) => s.symbol === h.symbol);
    const p = currentStock ? currentStock.price : h.currentPrice;
    return sum + h.shares * p;
  }, 0);

  const totalPortfolioValue = cashBalance + holdingsValue;
  const initialCapital = 100000;
  const totalPnl = totalPortfolioValue - initialCapital;
  const totalPnlPercent = (totalPnl / initialCapital) * 100;

  const handleOrderSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (numShares <= 0) return;

    if (tradeType === "BUY" && totalCost > cashBalance) {
      alert("Insufficient cash balance for this order.");
      return;
    }

    if (tradeType === "SELL" && (!existingHolding || existingHolding.shares < numShares)) {
      alert("You do not own enough shares to execute this sell order.");
      return;
    }

    onExecuteTrade(targetStock.symbol, tradeType, numShares, targetStock.price);
    if (onCloseModal) onCloseModal();
  };

  return (
    <div id="paper-trading-panel" className="w-full bg-slate-900 border border-slate-800 rounded-2xl p-4 md:p-6 shadow-xl space-y-5">
      {/* Top Portfolio Summary Banner */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="bg-slate-950 p-3 rounded-xl border border-slate-800/80">
          <div className="text-slate-400 text-xs flex items-center gap-1">
            <Wallet size={14} className="text-indigo-400" />
            <span>Total Value</span>
          </div>
          <div className="font-mono font-bold text-lg text-white mt-1">
            {formatCurrency(totalPortfolioValue)}
          </div>
        </div>

        <div className="bg-slate-950 p-3 rounded-xl border border-slate-800/80">
          <div className="text-slate-400 text-xs flex items-center gap-1">
            <DollarSign size={14} className="text-emerald-400" />
            <span>Cash Available</span>
          </div>
          <div className="font-mono font-bold text-lg text-slate-100 mt-1">
            {formatCurrency(cashBalance)}
          </div>
        </div>

        <div className="bg-slate-950 p-3 rounded-xl border border-slate-800/80">
          <div className="text-slate-400 text-xs">Unrealized P&L</div>
          <div className={`font-mono font-bold text-lg mt-1 ${totalPnl >= 0 ? "text-emerald-400" : "text-rose-400"}`}>
            {formatCurrency(totalPnl)} ({formatPercent(totalPnlPercent)})
          </div>
        </div>

        <div className="bg-slate-950 p-3 rounded-xl border border-slate-800/80 flex items-center justify-between">
          <div>
            <div className="text-slate-400 text-xs">Simulated Account</div>
            <div className="text-xs text-indigo-400 font-medium mt-1 flex items-center gap-1">
              <ShieldCheck size={14} /> $100K Paper Trading
            </div>
          </div>
          <button
            onClick={onResetPortfolio}
            className="p-2 text-slate-400 hover:text-rose-400 hover:bg-slate-800 rounded-lg transition-colors"
            title="Reset Portfolio to $100,000"
          >
            <RefreshCw size={15} />
          </button>
        </div>
      </div>

      {/* Tabs Header */}
      <div className="flex bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs">
        <button
          onClick={() => setActiveTab("trade")}
          className={`flex-1 py-2 font-semibold rounded-lg transition-all flex items-center justify-center gap-1.5 ${
            activeTab === "trade" ? "bg-indigo-600 text-white" : "text-slate-400 hover:text-slate-200"
          }`}
        >
          <ShoppingCart size={14} />
          <span>Execute Trade</span>
        </button>

        <button
          onClick={() => setActiveTab("holdings")}
          className={`flex-1 py-2 font-semibold rounded-lg transition-all flex items-center justify-center gap-1.5 ${
            activeTab === "holdings" ? "bg-indigo-600 text-white" : "text-slate-400 hover:text-slate-200"
          }`}
        >
          <Wallet size={14} />
          <span>Holdings ({holdings.length})</span>
        </button>

        <button
          onClick={() => setActiveTab("history")}
          className={`flex-1 py-2 font-semibold rounded-lg transition-all flex items-center justify-center gap-1.5 ${
            activeTab === "history" ? "bg-indigo-600 text-white" : "text-slate-400 hover:text-slate-200"
          }`}
        >
          <History size={14} />
          <span>Order Log ({orders.length})</span>
        </button>
      </div>

      {/* TAB 1: EXECUTE TRADE */}
      {activeTab === "trade" && (
        <form onSubmit={handleOrderSubmit} className="space-y-4 text-xs">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Select Asset */}
            <div className="space-y-1.5">
              <label className="text-slate-400 font-medium">Select Stock Asset</label>
              <select
                value={tradeSymbol}
                onChange={(e) => setTradeSymbol(e.target.value)}
                id="trade-stock-select"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-100 font-semibold focus:outline-none focus:border-indigo-500"
              >
                {stocks.map((s) => (
                  <option key={s.symbol} value={s.symbol}>
                    {s.symbol} - {s.name} ({formatCurrency(s.price)})
                  </option>
                ))}
              </select>
            </div>

            {/* Buy / Sell Toggle */}
            <div className="space-y-1.5">
              <label className="text-slate-400 font-medium">Order Direction</label>
              <div className="flex bg-slate-950 p-1 rounded-xl border border-slate-800 font-bold">
                <button
                  type="button"
                  onClick={() => setTradeType("BUY")}
                  id="trade-buy-btn"
                  className={`flex-1 py-1.5 rounded-lg transition-all ${
                    tradeType === "BUY"
                      ? "bg-emerald-500 text-slate-950 shadow-md"
                      : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  BUY
                </button>
                <button
                  type="button"
                  onClick={() => setTradeType("SELL")}
                  id="trade-sell-btn"
                  className={`flex-1 py-1.5 rounded-lg transition-all ${
                    tradeType === "SELL"
                      ? "bg-rose-500 text-slate-950 shadow-md"
                      : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  SELL
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Quantity Input */}
            <div className="space-y-1.5">
              <label className="text-slate-400 font-medium">Shares Quantity</label>
              <input
                type="number"
                min="1"
                value={sharesInput}
                onChange={(e) => setSharesInput(e.target.value)}
                id="trade-shares-input"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-100 font-mono font-bold focus:outline-none focus:border-indigo-500"
              />
            </div>

            {/* Live Price */}
            <div className="space-y-1.5">
              <label className="text-slate-400 font-medium">Market Execution Price</label>
              <div className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-100 font-mono font-bold">
                {formatCurrency(targetStock.price)}
              </div>
            </div>

            {/* Estimated Total */}
            <div className="space-y-1.5">
              <label className="text-slate-400 font-medium">Estimated Order Total</label>
              <div className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-indigo-400 font-mono font-extrabold text-sm">
                {formatCurrency(totalCost)}
              </div>
            </div>
          </div>

          <button
            type="submit"
            id="submit-trade-order-btn"
            className={`w-full py-3 font-extrabold text-sm rounded-xl transition-all shadow-lg ${
              tradeType === "BUY"
                ? "bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-emerald-500/20"
                : "bg-rose-500 hover:bg-rose-400 text-slate-950 shadow-rose-500/20"
            }`}
          >
            {tradeType === "BUY" ? "Confirm Market Buy" : "Confirm Market Sell"} ({numShares} Shares of {targetStock.symbol})
          </button>
        </form>
      )}

      {/* TAB 2: HOLDINGS */}
      {activeTab === "holdings" && (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 font-medium">
                <th className="py-2.5 px-3">Asset</th>
                <th className="py-2.5 px-3">Shares</th>
                <th className="py-2.5 px-3">Avg Price</th>
                <th className="py-2.5 px-3">Current Price</th>
                <th className="py-2.5 px-3">Market Value</th>
                <th className="py-2.5 px-3 text-right">Total P&L</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-mono">
              {holdings.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-500 font-sans">
                    No active positions in your portfolio.
                  </td>
                </tr>
              ) : (
                holdings.map((h) => {
                  const liveStock = stocks.find((s) => s.symbol === h.symbol);
                  const currentP = liveStock ? liveStock.price : h.currentPrice;
                  const value = h.shares * currentP;
                  const pnl = (currentP - h.avgCost) * h.shares;
                  const pnlPercent = ((currentP - h.avgCost) / h.avgCost) * 100;

                  return (
                    <tr key={h.symbol} className="hover:bg-slate-800/50 transition-colors">
                      <td className="py-2.5 px-3 font-sans font-bold text-slate-100">
                        {h.symbol}
                      </td>
                      <td className="py-2.5 px-3 text-slate-300">{h.shares}</td>
                      <td className="py-2.5 px-3 text-slate-400">{formatCurrency(h.avgCost)}</td>
                      <td className="py-2.5 px-3 text-slate-100 font-bold">{formatCurrency(currentP)}</td>
                      <td className="py-2.5 px-3 text-slate-200">{formatCurrency(value)}</td>
                      <td className={`py-2.5 px-3 text-right font-bold ${pnl >= 0 ? "text-emerald-400" : "text-rose-400"}`}>
                        {formatCurrency(pnl)} ({formatPercent(pnlPercent)})
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* TAB 3: ORDER HISTORY */}
      {activeTab === "history" && (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 font-medium">
                <th className="py-2.5 px-3">Timestamp</th>
                <th className="py-2.5 px-3">Type</th>
                <th className="py-2.5 px-3">Asset</th>
                <th className="py-2.5 px-3">Shares</th>
                <th className="py-2.5 px-3">Price</th>
                <th className="py-2.5 px-3 text-right">Total Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-mono">
              {orders.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-500 font-sans">
                    No trades executed yet.
                  </td>
                </tr>
              ) : (
                orders.map((o) => (
                  <tr key={o.id} className="hover:bg-slate-800/50 transition-colors">
                    <td className="py-2.5 px-3 text-slate-400 text-[11px] font-sans">
                      {o.timestamp}
                    </td>
                    <td className="py-2.5 px-3">
                      <span
                        className={`px-2 py-0.5 rounded font-bold text-[10px] ${
                          o.type === "BUY"
                            ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                            : "bg-rose-500/20 text-rose-400 border border-rose-500/30"
                        }`}
                      >
                        {o.type}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 font-sans font-bold text-slate-100">{o.symbol}</td>
                    <td className="py-2.5 px-3 text-slate-300">{o.shares}</td>
                    <td className="py-2.5 px-3 text-slate-300">{formatCurrency(o.executionPrice)}</td>
                    <td className="py-2.5 px-3 text-right font-bold text-slate-100">
                      {formatCurrency(o.totalAmount)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

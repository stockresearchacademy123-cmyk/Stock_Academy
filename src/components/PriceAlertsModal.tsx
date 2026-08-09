import React, { useState } from "react";
import { Bell, Plus, Trash2, X, CheckCircle } from "lucide-react";
import { Stock, PriceAlert } from "../types";
import { formatCurrency } from "../utils/stockEngine";

interface PriceAlertsModalProps {
  stocks: Stock[];
  alerts: PriceAlert[];
  onAddAlert: (symbol: string, targetPrice: number, condition: "ABOVE" | "BELOW") => void;
  onRemoveAlert: (id: string) => void;
  onClose: () => void;
}

export const PriceAlertsModal: React.FC<PriceAlertsModalProps> = ({
  stocks,
  alerts,
  onAddAlert,
  onRemoveAlert,
  onClose,
}) => {
  const [symbol, setSymbol] = useState<string>(stocks[0]?.symbol || "AAPL");
  const [condition, setCondition] = useState<"ABOVE" | "BELOW">("ABOVE");
  const [targetPrice, setTargetPrice] = useState<string>("150.00");

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const price = parseFloat(targetPrice);
    if (!price || price <= 0) return;

    onAddAlert(symbol, price, condition);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg p-5 shadow-2xl space-y-4 text-xs">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center space-x-2">
            <Bell size={18} className="text-amber-400" />
            <h2 className="text-base font-bold text-white">Custom Stock Price Alerts</h2>
          </div>
          <button onClick={onClose} className="p-1.5 text-slate-400 hover:text-white rounded-lg bg-slate-800">
            <X size={16} />
          </button>
        </div>

        {/* Create Form */}
        <form onSubmit={handleCreate} className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-3">
          <div className="font-semibold text-slate-300">Set New Trigger Alert</div>

          <div className="grid grid-cols-3 gap-2">
            {/* Symbol */}
            <div>
              <label className="text-slate-400">Stock Symbol</label>
              <select
                value={symbol}
                onChange={(e) => setSymbol(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2 py-1.5 text-slate-200 font-bold mt-1"
              >
                {stocks.map((s) => (
                  <option key={s.symbol} value={s.symbol}>
                    {s.symbol}
                  </option>
                ))}
              </select>
            </div>

            {/* Condition */}
            <div>
              <label className="text-slate-400">Condition</label>
              <select
                value={condition}
                onChange={(e) => setCondition(e.target.value as "ABOVE" | "BELOW")}
                className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2 py-1.5 text-slate-200 font-bold mt-1"
              >
                <option value="ABOVE">rises Above (&ge;)</option>
                <option value="BELOW">drops Below (&le;)</option>
              </select>
            </div>

            {/* Target Price */}
            <div>
              <label className="text-slate-400">Target Price ($)</label>
              <input
                type="number"
                step="0.1"
                value={targetPrice}
                onChange={(e) => setTargetPrice(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2 py-1.5 text-slate-100 font-mono font-bold mt-1"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-lg transition-all flex items-center justify-center gap-1.5"
          >
            <Plus size={14} />
            <span>Create Alert Rule</span>
          </button>
        </form>

        {/* Active Alerts List */}
        <div className="space-y-2">
          <div className="font-semibold text-slate-300">Active Alert Watchers</div>
          <div className="max-h-48 overflow-y-auto space-y-1.5">
            {alerts.length === 0 ? (
              <div className="text-slate-500 text-center py-4">No active price alerts set.</div>
            ) : (
              alerts.map((a) => (
                <div
                  key={a.id}
                  className="flex items-center justify-between p-2.5 bg-slate-950 border border-slate-800 rounded-xl font-mono"
                >
                  <div className="flex items-center space-x-2">
                    <span className="font-bold text-slate-100">{a.symbol}</span>
                    <span className="text-slate-400">
                      {a.condition === "ABOVE" ? "≥" : "≤"} {formatCurrency(a.targetPrice)}
                    </span>
                    {a.triggered && (
                      <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-400 font-sans text-[10px]">
                        TRIGGERED
                      </span>
                    )}
                  </div>
                  <button
                    onClick={() => onRemoveAlert(a.id)}
                    className="p-1 text-slate-500 hover:text-rose-400 transition-colors"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

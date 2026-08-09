import React, { useState } from "react";
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, Legend } from "recharts";
import { X, Plus, Trash2, Scale } from "lucide-react";
import { Stock, TimeFrame } from "../types";
import { formatPercent, formatCurrency } from "../utils/stockEngine";

interface ComparisonChartModalProps {
  baseStock: Stock;
  stocks: Stock[];
  onClose: () => void;
}

export const ComparisonChartModal: React.FC<ComparisonChartModalProps> = ({
  baseStock,
  stocks,
  onClose,
}) => {
  const [selectedSymbols, setSelectedSymbols] = useState<string[]>([
    baseStock.symbol,
    stocks.find((s) => s.symbol !== baseStock.symbol)?.symbol || "NVDA",
  ]);
  const [timeframe, setTimeframe] = useState<TimeFrame>("1M");

  const stockList = selectedSymbols
    .map((sym) => stocks.find((s) => s.symbol === sym))
    .filter((s): s is Stock => s !== undefined);

  // Normalize data to % return from start of timeframe
  const rawPointsCount = baseStock.historicalData[timeframe]?.length || 30;

  const chartData = Array.from({ length: rawPointsCount }).map((_, idx) => {
    const pointObj: any = {
      displayTime: baseStock.historicalData[timeframe]?.[idx]?.displayTime || `T${idx}`,
    };

    stockList.forEach((s) => {
      const dataArr = s.historicalData[timeframe] || [];
      const firstPrice = dataArr[0]?.close || s.previousClose;
      const currentPrice = dataArr[idx]?.close || s.price;
      const pctReturn = ((currentPrice - firstPrice) / (firstPrice || 1)) * 100;
      pointObj[s.symbol] = Number(pctReturn.toFixed(2));
      pointObj[`${s.symbol}_price`] = currentPrice;
    });

    return pointObj;
  });

  const colors = ["#10b981", "#38bdf8", "#f59e0b", "#e879f9", "#f43f5e"];

  const handleAddStock = (sym: string) => {
    if (!selectedSymbols.includes(sym) && selectedSymbols.length < 4) {
      setSelectedSymbols([...selectedSymbols, sym]);
    }
  };

  const handleRemoveStock = (sym: string) => {
    if (selectedSymbols.length > 1) {
      setSelectedSymbols(selectedSymbols.filter((s) => s !== sym));
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-4xl p-5 shadow-2xl space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center space-x-2">
            <Scale size={20} className="text-indigo-400" />
            <h2 className="text-lg font-bold text-white">Stock Performance Comparison</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg bg-slate-800"
          >
            <X size={18} />
          </button>
        </div>

        {/* Controls Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs bg-slate-950 p-2.5 rounded-xl border border-slate-800">
          <div className="flex items-center space-x-2 flex-wrap gap-y-2">
            <span className="text-slate-400">Comparing:</span>
            {selectedSymbols.map((sym, idx) => (
              <span
                key={sym}
                className="px-2.5 py-1 rounded-lg border font-bold flex items-center gap-1.5"
                style={{
                  borderColor: colors[idx % colors.length],
                  color: colors[idx % colors.length],
                  backgroundColor: `${colors[idx % colors.length]}15`,
                }}
              >
                {sym}
                {selectedSymbols.length > 1 && (
                  <button
                    onClick={() => handleRemoveStock(sym)}
                    className="hover:text-rose-400"
                  >
                    <Trash2 size={12} />
                  </button>
                )}
              </span>
            ))}

            {selectedSymbols.length < 4 && (
              <select
                onChange={(e) => {
                  if (e.target.value) handleAddStock(e.target.value);
                  e.target.value = "";
                }}
                className="bg-slate-900 border border-slate-800 rounded-lg px-2 py-1 text-slate-300 font-semibold focus:outline-none"
              >
                <option value="">+ Add Stock</option>
                {stocks
                  .filter((s) => !selectedSymbols.includes(s.symbol))
                  .map((s) => (
                    <option key={s.symbol} value={s.symbol}>
                      {s.symbol} - {s.name}
                    </option>
                  ))}
              </select>
            )}
          </div>

          <div className="flex bg-slate-900 p-1 rounded-lg border border-slate-800">
            {(["1W", "1M", "3M", "1Y", "5Y"] as TimeFrame[]).map((tf) => (
              <button
                key={tf}
                onClick={() => setTimeframe(tf)}
                className={`px-2 py-0.5 font-semibold rounded ${
                  timeframe === tf ? "bg-indigo-600 text-white" : "text-slate-400"
                }`}
              >
                {tf}
              </button>
            ))}
          </div>
        </div>

        {/* Recharts Performance Comparison Scale */}
        <div className="h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="displayTime" stroke="#64748b" fontSize={11} />
              <YAxis
                stroke="#64748b"
                fontSize={11}
                tickFormatter={(v) => `${v > 0 ? "+" : ""}${v}%`}
                orientation="right"
              />
              <Tooltip
                content={({ active, payload, label }: any) => {
                  if (active && payload && payload.length) {
                    return (
                      <div className="bg-slate-900 border border-slate-700 p-3 rounded-xl shadow-xl text-xs space-y-1 font-mono">
                        <div className="font-sans font-bold text-slate-300 mb-1 border-b border-slate-800 pb-1">
                          {label}
                        </div>
                        {payload.map((p: any, idx: number) => (
                          <div key={p.name} className="flex justify-between gap-4">
                            <span style={{ color: p.color }} className="font-bold">
                              {p.name}:
                            </span>
                            <span>
                              {formatPercent(p.value)} ({formatCurrency(p.payload[`${p.name}_price`])})
                            </span>
                          </div>
                        ))}
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Legend wrapperStyle={{ paddingTop: "10px", fontSize: "12px" }} />
              {selectedSymbols.map((sym, idx) => (
                <Line
                  key={sym}
                  type="monotone"
                  dataKey={sym}
                  stroke={colors[idx % colors.length]}
                  strokeWidth={2.5}
                  dot={false}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

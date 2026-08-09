import React, { useState } from "react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Bar,
  ComposedChart,
  ReferenceLine,
} from "recharts";
import {
  TrendingUp,
  Activity,
  Sliders,
  Maximize2,
  Eye,
  BarChart2,
  LineChart as LineChartIcon,
} from "lucide-react";
import {
  Stock,
  TimeFrame,
  ChartType,
  ChartTheme,
  TechnicalIndicatorsState,
  HistoricalPoint,
} from "../types";
import { formatCurrency, formatPercent, formatVolume } from "../utils/stockEngine";

interface InteractiveStockChartProps {
  stock: Stock;
  timeframe: TimeFrame;
  onChangeTimeframe: (tf: TimeFrame) => void;
  chartType: ChartType;
  onChangeChartType: (ct: ChartType) => void;
  chartTheme: ChartTheme;
  onChangeChartTheme: (theme: ChartTheme) => void;
  comparisonStock?: Stock | null;
  onRemoveComparison?: () => void;
}

export const InteractiveStockChart: React.FC<InteractiveStockChartProps> = ({
  stock,
  timeframe,
  onChangeTimeframe,
  chartType,
  onChangeChartType,
  chartTheme,
  onChangeChartTheme,
  comparisonStock,
  onRemoveComparison,
}) => {
  // Technical Indicators Toggle State
  const [indicators, setIndicators] = useState<TechnicalIndicatorsState>({
    ma20: true,
    ma50: false,
    rsi: false,
    bollingerBands: false,
    volume: true,
  });

  const [showControls, setShowControls] = useState<boolean>(false);

  const rawData: HistoricalPoint[] = stock.historicalData[timeframe] || [];
  const firstPoint = rawData[0]?.close || stock.previousClose;
  const lastPoint = rawData[rawData.length - 1]?.close || stock.price;
  const isPositivePeriod = lastPoint >= firstPoint;

  // Theme color maps
  const themeColors = {
    emerald: {
      primary: isPositivePeriod ? "#10b981" : "#f43f5e", // emerald-500 or rose-500
      secondary: "#6366f1", // indigo-500
      gradientStart: isPositivePeriod ? "rgba(16, 185, 129, 0.4)" : "rgba(244, 63, 94, 0.4)",
      gradientEnd: "rgba(15, 23, 42, 0.0)",
      ma20: "#38bdf8", // sky-400
      ma50: "#f59e0b", // amber-500
      bollinger: "#a855f7", // purple-500
      rsi: "#e879f9", // fuchsia-400
      barUp: "#10b981",
      barDown: "#f43f5e",
    },
    cyber: {
      primary: "#06b6d4", // cyan-500
      secondary: "#ec4899", // pink-500
      gradientStart: "rgba(6, 182, 212, 0.45)",
      gradientEnd: "rgba(15, 23, 42, 0.0)",
      ma20: "#a855f7",
      ma50: "#f43f5e",
      bollinger: "#10b981",
      rsi: "#38bdf8",
      barUp: "#06b6d4",
      barDown: "#ec4899",
    },
    dark: {
      primary: "#6366f1", // indigo-500
      secondary: "#10b981",
      gradientStart: "rgba(99, 102, 241, 0.4)",
      gradientEnd: "rgba(15, 23, 42, 0.0)",
      ma20: "#38bdf8",
      ma50: "#f59e0b",
      bollinger: "#10b981",
      rsi: "#e879f9",
      barUp: "#6366f1",
      barDown: "#f43f5e",
    },
    amber: {
      primary: "#f59e0b", // amber-500
      secondary: "#10b981",
      gradientStart: "rgba(245, 158, 11, 0.4)",
      gradientEnd: "rgba(15, 23, 42, 0.0)",
      ma20: "#06b6d4",
      ma50: "#a855f7",
      bollinger: "#38bdf8",
      rsi: "#f43f5e",
      barUp: "#f59e0b",
      barDown: "#ef4444",
    },
  };

  const activeTheme = themeColors[chartTheme];

  const minPrice = Math.min(...rawData.map((d) => d.low || d.price)) * 0.995;
  const maxPrice = Math.max(...rawData.map((d) => d.high || d.price)) * 1.005;

  const periodChange = lastPoint - firstPoint;
  const periodPercent = ((lastPoint - firstPoint) / (firstPoint || 1)) * 100;

  // Custom Chart Tooltip
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const data: HistoricalPoint = payload[0].payload;
      const isCandleUp = data.close >= data.open;

      return (
        <div className="bg-slate-900/95 border border-slate-700/80 p-3 rounded-xl shadow-2xl backdrop-blur-md text-xs space-y-2 min-w-[190px]">
          <div className="font-semibold text-slate-300 border-b border-slate-800 pb-1 flex justify-between">
            <span>{data.displayTime}</span>
            <span className="text-slate-400 font-mono">{stock.symbol}</span>
          </div>

          <div className="grid grid-cols-2 gap-x-3 gap-y-1 font-mono">
            <div>
              <span className="text-slate-400">Close:</span>{" "}
              <span className="text-white font-bold">{formatCurrency(data.close)}</span>
            </div>
            <div>
              <span className="text-slate-400">Open:</span>{" "}
              <span className="text-slate-200">{formatCurrency(data.open)}</span>
            </div>
            <div>
              <span className="text-slate-400">High:</span>{" "}
              <span className="text-emerald-400">{formatCurrency(data.high)}</span>
            </div>
            <div>
              <span className="text-slate-400">Low:</span>{" "}
              <span className="text-rose-400">{formatCurrency(data.low)}</span>
            </div>
          </div>

          {indicators.volume && (
            <div className="border-t border-slate-800 pt-1 text-slate-400 font-mono">
              Vol: <span className="text-slate-200">{formatVolume(data.volume)}</span>
            </div>
          )}

          {(indicators.ma20 || indicators.ma50 || indicators.rsi) && (
            <div className="border-t border-slate-800 pt-1 space-y-0.5 text-[11px] font-mono">
              {indicators.ma20 && data.ma20 && (
                <div style={{ color: activeTheme.ma20 }}>
                  MA20: {formatCurrency(data.ma20)}
                </div>
              )}
              {indicators.ma50 && data.ma50 && (
                <div style={{ color: activeTheme.ma50 }}>
                  MA50: {formatCurrency(data.ma50)}
                </div>
              )}
              {indicators.rsi && data.rsi && (
                <div style={{ color: activeTheme.rsi }}>
                  RSI(14): {data.rsi.toFixed(1)}
                </div>
              )}
            </div>
          )}
        </div>
      );
    }
    return null;
  };

  return (
    <div id="interactive-stock-chart-panel" className="w-full bg-slate-900 border border-slate-800 rounded-2xl p-4 md:p-6 shadow-xl space-y-4">
      {/* Chart Top Controls Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-800/80 pb-4">
        {/* Left: Timeframe Selectors & Performance Metric */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex bg-slate-950 p-1 rounded-xl border border-slate-800">
            {(["1D", "1W", "1M", "3M", "1Y", "5Y", "MAX"] as TimeFrame[]).map((tf) => (
              <button
                key={tf}
                onClick={() => onChangeTimeframe(tf)}
                id={`tf-btn-${tf}`}
                className={`px-2.5 py-1 text-xs font-semibold rounded-lg transition-all ${
                  timeframe === tf
                    ? "bg-indigo-600 text-white shadow-md"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                {tf}
              </button>
            ))}
          </div>

          <div className="flex items-center space-x-1.5 px-3 py-1 rounded-lg bg-slate-950 border border-slate-800 font-mono text-xs">
            <span className="text-slate-400">Period P&L:</span>
            <span className={`font-bold ${isPositivePeriod ? "text-emerald-400" : "text-rose-400"}`}>
              {formatPercent(periodPercent)} ({formatCurrency(periodChange)})
            </span>
          </div>
        </div>

        {/* Right: Chart Type, Theme, and Custom Indicators Toggle */}
        <div className="flex items-center space-x-2 flex-wrap gap-y-2">
          {/* Chart Type Toggle */}
          <div className="flex bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs">
            <button
              onClick={() => onChangeChartType("area")}
              className={`p-1.5 rounded-lg flex items-center space-x-1 ${
                chartType === "area" ? "bg-slate-800 text-indigo-400" : "text-slate-400"
              }`}
              title="Area Chart"
            >
              <Activity size={15} />
            </button>
            <button
              onClick={() => onChangeChartType("line")}
              className={`p-1.5 rounded-lg flex items-center space-x-1 ${
                chartType === "line" ? "bg-slate-800 text-indigo-400" : "text-slate-400"
              }`}
              title="Line Chart"
            >
              <LineChartIcon size={15} />
            </button>
            <button
              onClick={() => onChangeChartType("candlestick")}
              className={`p-1.5 rounded-lg flex items-center space-x-1 ${
                chartType === "candlestick" ? "bg-slate-800 text-indigo-400" : "text-slate-400"
              }`}
              title="Candlestick View"
            >
              <BarChart2 size={15} />
            </button>
          </div>

          {/* Indicators Toggle Menu Button */}
          <button
            onClick={() => setShowControls(!showControls)}
            id="toggle-indicators-panel-btn"
            className={`p-2 rounded-xl border text-xs font-medium flex items-center space-x-1.5 transition-all ${
              showControls
                ? "bg-indigo-600/30 text-indigo-300 border-indigo-500"
                : "bg-slate-950 text-slate-300 border-slate-800 hover:bg-slate-800"
            }`}
          >
            <Sliders size={15} />
            <span>Indicators</span>
          </button>
        </div>
      </div>

      {/* Expanded Technical Indicators & Customization Settings */}
      {showControls && (
        <div className="p-3 bg-slate-950/80 border border-slate-800 rounded-xl space-y-3 text-xs">
          <div className="flex items-center justify-between font-semibold text-slate-300 border-b border-slate-800/80 pb-2">
            <span>TECHNICAL OVERLAYS & CUSTOMIZATION</span>
            <div className="flex items-center space-x-2">
              <span className="text-slate-400">Palette:</span>
              {(["emerald", "cyber", "dark", "amber"] as ChartTheme[]).map((thm) => (
                <button
                  key={thm}
                  onClick={() => onChangeChartTheme(thm)}
                  className={`w-4 h-4 rounded-full border ${
                    chartTheme === thm ? "ring-2 ring-indigo-400 scale-110" : "opacity-60 hover:opacity-100"
                  } ${
                    thm === "emerald"
                      ? "bg-emerald-500 border-emerald-400"
                      : thm === "cyber"
                      ? "bg-cyan-500 border-cyan-400"
                      : thm === "dark"
                      ? "bg-indigo-500 border-indigo-400"
                      : "bg-amber-500 border-amber-400"
                  }`}
                />
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            <label className="flex items-center space-x-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={indicators.ma20}
                onChange={(e) => setIndicators({ ...indicators, ma20: e.target.checked })}
                className="rounded border-slate-700 text-indigo-600 focus:ring-0 bg-slate-900"
              />
              <span style={{ color: activeTheme.ma20 }}>MA 20</span>
            </label>

            <label className="flex items-center space-x-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={indicators.ma50}
                onChange={(e) => setIndicators({ ...indicators, ma50: e.target.checked })}
                className="rounded border-slate-700 text-indigo-600 focus:ring-0 bg-slate-900"
              />
              <span style={{ color: activeTheme.ma50 }}>MA 50</span>
            </label>

            <label className="flex items-center space-x-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={indicators.bollingerBands}
                onChange={(e) =>
                  setIndicators({ ...indicators, bollingerBands: e.target.checked })
                }
                className="rounded border-slate-700 text-indigo-600 focus:ring-0 bg-slate-900"
              />
              <span style={{ color: activeTheme.bollinger }}>Bollinger Bands</span>
            </label>

            <label className="flex items-center space-x-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={indicators.rsi}
                onChange={(e) => setIndicators({ ...indicators, rsi: e.target.checked })}
                className="rounded border-slate-700 text-indigo-600 focus:ring-0 bg-slate-900"
              />
              <span style={{ color: activeTheme.rsi }}>RSI (14)</span>
            </label>

            <label className="flex items-center space-x-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={indicators.volume}
                onChange={(e) => setIndicators({ ...indicators, volume: e.target.checked })}
                className="rounded border-slate-700 text-indigo-600 focus:ring-0 bg-slate-900"
              />
              <span className="text-slate-300">Volume Bars</span>
            </label>
          </div>
        </div>
      )}

      {/* Main Interactive Recharts Engine */}
      <div className="w-full h-[360px] md:h-[420px] relative">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={rawData} margin={{ top: 15, right: 10, left: 0, bottom: 5 }}>
            <defs>
              <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={activeTheme.primary} stopOpacity={0.4} />
                <stop offset="95%" stopColor={activeTheme.primary} stopOpacity={0.0} />
              </linearGradient>
            </defs>

            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />

            <XAxis
              dataKey="displayTime"
              stroke="#64748b"
              fontSize={11}
              tickLine={false}
              axisLine={{ stroke: "#334155" }}
            />

            <YAxis
              domain={[minPrice, maxPrice]}
              stroke="#64748b"
              fontSize={11}
              tickFormatter={(v) => `$${v.toFixed(0)}`}
              tickLine={false}
              axisLine={{ stroke: "#334155" }}
              orientation="right"
            />

            <Tooltip content={<CustomTooltip />} />

            {/* Volume Bars */}
            {indicators.volume && (
              <Bar
                dataKey="volume"
                yAxisId={1}
                fill="#334155"
                opacity={0.3}
                radius={[2, 2, 0, 0]}
              />
            )}
            <YAxis yAxisId={1} hide />

            {/* Area or Line Chart */}
            {chartType === "area" && (
              <Area
                type="monotone"
                dataKey="close"
                stroke={activeTheme.primary}
                strokeWidth={2.5}
                fillOpacity={1}
                fill="url(#chartGradient)"
              />
            )}

            {chartType === "line" && (
              <Line
                type="monotone"
                dataKey="close"
                stroke={activeTheme.primary}
                strokeWidth={2.5}
                dot={false}
              />
            )}

            {/* Candlestick visual simulation */}
            {chartType === "candlestick" && (
              <Bar
                dataKey="close"
                fill={activeTheme.primary}
                radius={[2, 2, 2, 2]}
              />
            )}

            {/* Moving Average 20 */}
            {indicators.ma20 && (
              <Line
                type="monotone"
                dataKey="ma20"
                stroke={activeTheme.ma20}
                strokeWidth={1.5}
                dot={false}
                strokeDasharray="4 2"
              />
            )}

            {/* Moving Average 50 */}
            {indicators.ma50 && (
              <Line
                type="monotone"
                dataKey="ma50"
                stroke={activeTheme.ma50}
                strokeWidth={1.5}
                dot={false}
              />
            )}

            {/* Bollinger Bands */}
            {indicators.bollingerBands && (
              <>
                <Line
                  type="monotone"
                  dataKey="upperBand"
                  stroke={activeTheme.bollinger}
                  strokeWidth={1}
                  strokeDasharray="3 3"
                  dot={false}
                />
                <Line
                  type="monotone"
                  dataKey="lowerBand"
                  stroke={activeTheme.bollinger}
                  strokeWidth={1}
                  strokeDasharray="3 3"
                  dot={false}
                />
              </>
            )}
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      {/* RSI Sub-chart when enabled */}
      {indicators.rsi && (
        <div className="border-t border-slate-800 pt-3 space-y-1">
          <div className="flex justify-between text-xs text-slate-400 font-mono">
            <span>RSI (14) Oscillator</span>
            <span style={{ color: activeTheme.rsi }}>
              Current: {rawData[rawData.length - 1]?.rsi?.toFixed(1) || "50.0"}
            </span>
          </div>
          <div className="h-24 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={rawData} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
                <YAxis domain={[0, 100]} stroke="#64748b" fontSize={10} orientation="right" />
                <ReferenceLine y={70} stroke="#f43f5e" strokeDasharray="3 3" />
                <ReferenceLine y={30} stroke="#10b981" strokeDasharray="3 3" />
                <Line
                  type="monotone"
                  dataKey="rsi"
                  stroke={activeTheme.rsi}
                  strokeWidth={1.5}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  );
};

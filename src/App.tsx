import React, { useState, useEffect, useRef } from "react";
import {
  TrendingUp,
  Activity,
  BarChart3,
  Bell,
  Star,
  RefreshCw,
  Wallet,
  Sparkles,
  Zap,
  Globe,
  Sliders,
  X,
  Layers,
} from "lucide-react";
import {
  Stock,
  TimeFrame,
  ChartType,
  ChartTheme,
  PriceDirection,
  TradeOrder,
  PortfolioHolding,
  PriceAlert,
} from "./types";
import { getInitialStocks } from "./data/stocksData";
import { StockTickerBanner } from "./components/StockTickerBanner";
import { StockHeader } from "./components/StockHeader";
import { InteractiveStockChart } from "./components/InteractiveStockChart";
import { StockListTable } from "./components/StockListTable";
import { PaperTradingPanel } from "./components/PaperTradingPanel";
import { AIStockInsights } from "./components/AIStockInsights";
import { AcademySection } from "./components/AcademySection";
import { ComparisonChartModal } from "./components/ComparisonChartModal";
import { PriceAlertsModal } from "./components/PriceAlertsModal";
import { formatCurrency } from "./utils/stockEngine";

export default function App() {
  // Main State
  const [stocks, setStocks] = useState<Stock[]>(() => getInitialStocks());
  const [selectedSymbol, setSelectedSymbol] = useState<string>("NVDA");
  const [timeframe, setTimeframe] = useState<TimeFrame>("1M");
  const [chartType, setChartType] = useState<ChartType>("area");
  const [chartTheme, setChartTheme] = useState<ChartTheme>("emerald");
  const [activeTab, setActiveTab] = useState<"market" | "academy" | "portfolio">("market");

  // Live Stream Simulation State
  const [isStreaming, setIsStreaming] = useState<boolean>(true);
  const [tickInterval, setTickInterval] = useState<number>(1000);
  const [lastTickEvent, setLastTickEvent] = useState<{
    symbol: string;
    direction: PriceDirection;
  } | null>(null);

  // Watchlist & Portfolio State
  const [watchlistSymbols, setWatchlistSymbols] = useState<string[]>([
    "NVDA",
    "AAPL",
    "TSLA",
    "BTC-USD",
  ]);
  const [cashBalance, setCashBalance] = useState<number>(100000);
  const [holdings, setHoldings] = useState<PortfolioHolding[]>([
    {
      symbol: "NVDA",
      name: "NVIDIA Corporation",
      shares: 20,
      avgCost: 125.0,
      currentPrice: 138.25,
      totalValue: 2765.0,
      totalPnl: 265.0,
      totalPnlPercent: 10.6,
    },
  ]);
  const [orders, setOrders] = useState<TradeOrder[]>([]);

  // Alerts & Notifications State
  const [alerts, setAlerts] = useState<PriceAlert[]>([
    {
      id: "a1",
      symbol: "NVDA",
      targetPrice: 140.0,
      condition: "ABOVE",
      triggered: false,
      createdAt: new Date().toLocaleDateString(),
    },
  ]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Modals Control
  const [activeModal, setActiveModal] = useState<
    "trade" | "compare" | "ai" | "alerts" | null
  >(null);

  const selectedStock =
    stocks.find((s) => s.symbol === selectedSymbol) || stocks[0];

  // REAL-TIME TICKER STREAMING ENGINE
  useEffect(() => {
    if (!isStreaming) return;

    const timer = setInterval(() => {
      setStocks((prevStocks) => {
        // Randomly pick a stock to fluctuate
        const randomIndex = Math.floor(Math.random() * prevStocks.length);
        const target = prevStocks[randomIndex];

        // Volatility calculation
        const volatility =
          target.sector === "Cryptocurrency"
            ? 0.012
            : target.sector === "Technology"
            ? 0.006
            : 0.003;

        const changeRatio = (Math.random() - 0.49) * volatility;
        if (Math.abs(changeRatio) < 0.0005) return prevStocks;

        const oldP = target.price;
        const newP = Number(Math.max(1, oldP * (1 + changeRatio)).toFixed(2));
        const direction: PriceDirection =
          newP > oldP ? "up" : newP < oldP ? "down" : "flat";

        const change = Number((newP - target.previousClose).toFixed(2));
        const changePercent = Number(
          ((change / target.previousClose) * 100).toFixed(2)
        );

        const high24h = Math.max(target.high24h, newP);
        const low24h = Math.min(target.low24h, newP);

        // Update last tick event for animations!
        setLastTickEvent({ symbol: target.symbol, direction });

        // Update sparkline
        const updatedSparkline = [...target.sparkline.slice(1), newP];

        // Update 1D historical points
        const current1D = [...(target.historicalData["1D"] || [])];
        if (current1D.length > 0) {
          const lastPt = { ...current1D[current1D.length - 1] };
          lastPt.close = newP;
          lastPt.high = Math.max(lastPt.high, newP);
          lastPt.low = Math.min(lastPt.low, newP);
          current1D[current1D.length - 1] = lastPt;
        }

        // Check alerts
        alerts.forEach((alt) => {
          if (alt.symbol === target.symbol && !alt.triggered) {
            if (
              (alt.condition === "ABOVE" && newP >= alt.targetPrice) ||
              (alt.condition === "BELOW" && newP <= alt.targetPrice)
            ) {
              setToastMessage(
                `🔔 PRICE ALERT: ${target.symbol} is now ${formatCurrency(
                  newP
                )} (${alt.condition === "ABOVE" ? "Above" : "Below"} target ${formatCurrency(
                  alt.targetPrice
                )})`
              );
              alt.triggered = true;
            }
          }
        });

        const updated = [...prevStocks];
        updated[randomIndex] = {
          ...target,
          price: newP,
          change,
          changePercent,
          high24h,
          low24h,
          lastUpdated: new Date().toLocaleTimeString(),
          lastDirection: direction,
          lastChangeTimestamp: Date.now(),
          sparkline: updatedSparkline,
          historicalData: {
            ...target.historicalData,
            "1D": current1D,
          },
        };

        return updated;
      });
    }, tickInterval);

    return () => clearInterval(timer);
  }, [isStreaming, tickInterval, alerts]);

  // Trigger Market Volatility Pulse
  const handleTriggerVolatility = () => {
    setStocks((prevStocks) =>
      prevStocks.map((s) => {
        const shock = (Math.random() - 0.45) * 0.035; // 3.5% swing
        const newP = Number(Math.max(1, s.price * (1 + shock)).toFixed(2));
        const change = Number((newP - s.previousClose).toFixed(2));
        const changePercent = Number(
          ((change / s.previousClose) * 100).toFixed(2)
        );
        return {
          ...s,
          price: newP,
          change,
          changePercent,
        };
      })
    );
    setToastMessage("⚡ Market Volatility Pulse Injected Across All Assets!");
  };

  // Watchlist Toggle
  const handleToggleWatchlist = (symbol: string) => {
    if (watchlistSymbols.includes(symbol)) {
      setWatchlistSymbols(watchlistSymbols.filter((s) => s !== symbol));
    } else {
      setWatchlistSymbols([...watchlistSymbols, symbol]);
    }
  };

  // Trade Execution
  const handleExecuteTrade = (
    symbol: string,
    type: "BUY" | "SELL",
    shares: number,
    executionPrice: number
  ) => {
    const totalAmount = shares * executionPrice;
    const target = stocks.find((s) => s.symbol === symbol) || selectedStock;

    if (type === "BUY") {
      setCashBalance((prev) => prev - totalAmount);

      setHoldings((prev) => {
        const existing = prev.find((h) => h.symbol === symbol);
        if (existing) {
          const totalShares = existing.shares + shares;
          const totalSpent = existing.shares * existing.avgCost + totalAmount;
          const avgCost = Number((totalSpent / totalShares).toFixed(2));
          return prev.map((h) =>
            h.symbol === symbol
              ? {
                  ...h,
                  shares: totalShares,
                  avgCost,
                  currentPrice: executionPrice,
                  totalValue: totalShares * executionPrice,
                  totalPnl: (executionPrice - avgCost) * totalShares,
                  totalPnlPercent: ((executionPrice - avgCost) / avgCost) * 100,
                }
              : h
          );
        } else {
          return [
            ...prev,
            {
              symbol,
              name: target.name,
              shares,
              avgCost: executionPrice,
              currentPrice: executionPrice,
              totalValue: totalAmount,
              totalPnl: 0,
              totalPnlPercent: 0,
            },
          ];
        }
      });

      setToastMessage(
        `✅ BOUGHT ${shares} shares of ${symbol} at ${formatCurrency(
          executionPrice
        )}`
      );
    } else {
      // SELL
      setCashBalance((prev) => prev + totalAmount);

      setHoldings((prev) => {
        const existing = prev.find((h) => h.symbol === symbol);
        if (!existing) return prev;

        const remainingShares = existing.shares - shares;
        if (remainingShares <= 0) {
          return prev.filter((h) => h.symbol !== symbol);
        } else {
          return prev.map((h) =>
            h.symbol === symbol
              ? {
                  ...h,
                  shares: remainingShares,
                  totalValue: remainingShares * executionPrice,
                  totalPnl:
                    (executionPrice - existing.avgCost) * remainingShares,
                  totalPnlPercent:
                    ((executionPrice - existing.avgCost) / existing.avgCost) *
                    100,
                }
              : h
          );
        }
      });

      setToastMessage(
        `💰 SOLD ${shares} shares of ${symbol} at ${formatCurrency(
          executionPrice
        )}`
      );
    }

    // Record order log
    const newOrder: TradeOrder = {
      id: "ord-" + Date.now(),
      symbol,
      name: target.name,
      type,
      shares,
      executionPrice,
      totalAmount,
      timestamp: new Date().toLocaleTimeString(),
    };
    setOrders((prev) => [newOrder, ...prev]);
  };

  // Add Price Alert
  const handleAddAlert = (
    symbol: string,
    targetPrice: number,
    condition: "ABOVE" | "BELOW"
  ) => {
    const newAlt: PriceAlert = {
      id: "alt-" + Date.now(),
      symbol,
      targetPrice,
      condition,
      triggered: false,
      createdAt: new Date().toLocaleDateString(),
    };
    setAlerts((prev) => [...prev, newAlt]);
    setToastMessage(
      `🔔 Alert set for ${symbol} when price is ${
        condition === "ABOVE" ? ">= " : "<= "
      }${formatCurrency(targetPrice)}`
    );
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans antialiased selection:bg-indigo-500 selection:text-white flex flex-col">
      {/* Toast Notification Banner */}
      {toastMessage && (
        <div className="fixed top-14 left-1/2 -translate-x-1/2 z-50 bg-indigo-600 text-white px-4 py-2.5 rounded-2xl shadow-2xl border border-indigo-400/50 flex items-center space-x-3 text-xs font-semibold animate-bounce">
          <span>{toastMessage}</span>
          <button
            onClick={() => setToastMessage(null)}
            className="hover:opacity-80"
          >
            <X size={14} />
          </button>
        </div>
      )}

      {/* Top Header Navigation */}
      <header className="w-full bg-slate-900 border-b border-slate-800 sticky top-0 z-40 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 py-2.5 flex flex-col md:flex-row items-center justify-between gap-3">
          <div className="flex items-center space-x-3 w-full md:w-auto justify-between md:justify-start">
            <div className="flex items-center space-x-2.5">
              <div className="p-2 bg-gradient-to-tr from-indigo-600 to-violet-500 rounded-xl shadow-lg shadow-indigo-500/30 text-white font-extrabold flex items-center justify-center">
                <TrendingUp size={20} />
              </div>
              <div>
                <span className="font-extrabold text-base md:text-lg text-white tracking-tight flex items-center gap-1.5">
                  Stock Research Academy
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                    ACADEMY & PRO
                  </span>
                </span>
                <p className="text-[11px] text-slate-400 font-medium hidden sm:block">
                  📞 +91 92854 81006 | 📧 stockresearchacademy123@gmail.com
                </p>
              </div>
            </div>

            <a
              href="tel:9285481006"
              className="md:hidden px-2.5 py-1 bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 rounded-lg text-[11px] font-bold flex items-center gap-1"
            >
              📞 Call
            </a>
          </div>

          {/* Navigation Bar Tabs */}
          <div className="flex items-center space-x-1.5 bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs w-full md:w-auto justify-center">
            <button
              onClick={() => setActiveTab("market")}
              className={`px-3 py-1.5 font-bold rounded-lg transition-all flex items-center gap-1.5 ${
                activeTab === "market"
                  ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/30"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <Activity size={14} />
              <span>Live Market</span>
            </button>

            <button
              onClick={() => setActiveTab("academy")}
              className={`px-3 py-1.5 font-bold rounded-lg transition-all flex items-center gap-1.5 ${
                activeTab === "academy"
                  ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/30"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <Zap size={14} className="text-amber-400" />
              <span>Academy & Courses</span>
            </button>

            <button
              onClick={() => setActiveTab("portfolio")}
              className={`px-3 py-1.5 font-bold rounded-lg transition-all flex items-center gap-1.5 ${
                activeTab === "portfolio"
                  ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/30"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <Wallet size={14} />
              <span>Paper Portfolio</span>
            </button>
          </div>

          <div className="hidden lg:flex items-center space-x-2">
            <button
              onClick={() => setActiveModal("alerts")}
              id="open-alerts-btn"
              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-xl text-xs font-semibold transition-all flex items-center space-x-1.5"
            >
              <Bell size={15} className="text-amber-400" />
              <span>Alerts ({alerts.length})</span>
            </button>

            <button
              onClick={() => setActiveModal("trade")}
              id="open-portfolio-btn"
              className="px-3.5 py-1.5 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 text-slate-950 font-extrabold rounded-xl text-xs shadow-md shadow-emerald-500/20 transition-all flex items-center space-x-1.5"
            >
              <Wallet size={15} />
              <span>Trade</span>
            </button>
          </div>
        </div>
      </header>

      {/* Real-time Ticker Marquee Banner */}
      <StockTickerBanner
        stocks={stocks}
        selectedStock={selectedStock}
        onSelectStock={(s) => setSelectedSymbol(s.symbol)}
        isStreaming={isStreaming}
        onToggleStreaming={() => setIsStreaming(!isStreaming)}
        tickInterval={tickInterval}
        onChangeTickInterval={setTickInterval}
        onTriggerVolatility={handleTriggerVolatility}
        lastTickEvent={lastTickEvent}
      />

      {/* Main Workspace */}
      <main className="max-w-7xl mx-auto w-full px-4 py-6 space-y-8 flex-1">
        {activeTab === "academy" && (
          <AcademySection
            onSelectPlan={(plan, price) =>
              setToastMessage(`Selected Stock Research Academy plan: ${plan} (${price})`)
            }
          />
        )}

        {activeTab === "portfolio" && (
          <PaperTradingPanel
            selectedStock={selectedStock}
            stocks={stocks}
            cashBalance={cashBalance}
            holdings={holdings}
            orders={orders}
            onExecuteTrade={handleExecuteTrade}
            onResetPortfolio={() => {
              setCashBalance(100000);
              setHoldings([]);
              setOrders([]);
              setToastMessage("Portfolio reset to $100,000 cash balance.");
            }}
          />
        )}

        {activeTab === "market" && (
          <>
            {/* Selected Stock Live Header Card */}
            <StockHeader
              stock={selectedStock}
              isWatchlisted={watchlistSymbols.includes(selectedStock.symbol)}
              onToggleWatchlist={handleToggleWatchlist}
              onOpenTradeModal={() => setActiveModal("trade")}
              onOpenCompareModal={() => setActiveModal("compare")}
              onOpenAiInsights={() => setActiveModal("ai")}
              lastTickEvent={lastTickEvent}
            />

            {/* Interactive Stock Chart */}
            <InteractiveStockChart
              stock={selectedStock}
              timeframe={timeframe}
              onChangeTimeframe={setTimeframe}
              chartType={chartType}
              onChangeChartType={setChartType}
              chartTheme={chartTheme}
              onChangeChartTheme={setChartTheme}
            />

            {/* Gemini AI Market Insights Block */}
            <AIStockInsights stock={selectedStock} timeframe={timeframe} />

            {/* Stock List Directory & Real-time Table */}
            <StockListTable
              stocks={stocks}
              selectedStock={selectedStock}
              onSelectStock={(s) => setSelectedSymbol(s.symbol)}
              watchlistSymbols={watchlistSymbols}
              onToggleWatchlist={handleToggleWatchlist}
              onOpenTradeModal={(s) => {
                setSelectedSymbol(s.symbol);
                setActiveModal("trade");
              }}
              lastTickEvent={lastTickEvent}
            />

            {/* Stock Research Academy Featured Highlight */}
            <AcademySection
              onSelectPlan={(plan, price) =>
                setToastMessage(`Selected Stock Research Academy plan: ${plan} (${price})`)
              }
            />
          </>
        )}
      </main>

      {/* MODALS */}
      {activeModal === "compare" && (
        <ComparisonChartModal
          baseStock={selectedStock}
          stocks={stocks}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === "alerts" && (
        <PriceAlertsModal
          stocks={stocks}
          alerts={alerts}
          onAddAlert={handleAddAlert}
          onRemoveAlert={(id) => setAlerts(alerts.filter((a) => a.id !== id))}
          onClose={() => setActiveModal(null)}
        />
      )}

      {/* Footer */}
      <footer className="w-full bg-slate-900 border-t border-slate-800 text-slate-500 py-6 text-center text-xs space-y-1">
        <p className="font-semibold text-slate-400">
          Real-Time Stock Market Data & Interactive Analytics Dashboard
        </p>
        <p>
          Simulated market ticker with live price change flash animations & Gemini AI insights.
        </p>
      </footer>
    </div>
  );
}

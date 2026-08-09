import React, { useState } from "react";
import { Sparkles, Send, RefreshCw, Bot, CheckCircle2, AlertTriangle, BookOpen } from "lucide-react";
import { Stock, TimeFrame } from "../types";
import { formatCurrency, formatPercent } from "../utils/stockEngine";

interface AIStockInsightsProps {
  stock: Stock;
  timeframe: TimeFrame;
  onClose?: () => void;
}

export const AIStockInsights: React.FC<AIStockInsightsProps> = ({
  stock,
  timeframe,
}) => {
  const [activeTab, setActiveTab] = useState<"report" | "chat">("report");
  const [report, setReport] = useState<string>("");
  const [loadingReport, setLoadingReport] = useState<boolean>(false);
  const [reportError, setReportError] = useState<string | null>(null);

  // Chat State
  const [chatInput, setChatInput] = useState<string>("");
  const [messages, setMessages] = useState<
    Array<{ sender: "user" | "ai"; text: string; time: string }>
  >([
    {
      sender: "ai",
      text: `Hello! I am your AI Market Assistant. Ask me anything about ${stock.name} (${stock.symbol}), technical resistance levels, macro catalysts, or risk factors.`,
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    },
  ]);
  const [loadingChat, setLoadingChat] = useState<boolean>(false);

  const fetchDeepReport = async () => {
    setLoadingReport(true);
    setReportError(null);

    try {
      const response = await fetch("/api/stock-analysis", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          symbol: stock.symbol,
          name: stock.name,
          price: stock.price,
          changePercent: stock.changePercent,
          period: timeframe,
          promptType: "deep-analysis",
        }),
      });

      const data = await response.json();
      if (data.error) {
        setReportError(data.error);
      } else {
        setReport(data.analysis);
      }
    } catch (err: any) {
      setReportError("Failed to communicate with AI analysis server.");
    } finally {
      setLoadingReport(false);
    }
  };

  const handleSendChatMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || loadingChat) return;

    const userText = chatInput.trim();
    const nowTime = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

    setMessages((prev) => [...prev, { sender: "user", text: userText, time: nowTime }]);
    setChatInput("");
    setLoadingChat(true);

    try {
      const response = await fetch("/api/stock-analysis", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          symbol: stock.symbol,
          name: stock.name,
          price: stock.price,
          changePercent: stock.changePercent,
          promptType: "chat",
          userMessage: userText,
        }),
      });

      const data = await response.json();
      if (data.analysis) {
        setMessages((prev) => [
          ...prev,
          {
            sender: "ai",
            text: data.analysis,
            time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          },
        ]);
      } else if (data.error) {
        setMessages((prev) => [
          ...prev,
          {
            sender: "ai",
            text: `⚠️ ${data.error}`,
            time: nowTime,
          },
        ]);
      }
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          sender: "ai",
          text: "⚠️ Failed to get AI response. Please try again.",
          time: nowTime,
        },
      ]);
    } finally {
      setLoadingChat(false);
    }
  };

  return (
    <div id="ai-stock-insights-panel" className="w-full bg-slate-900 border border-slate-800 rounded-2xl p-4 md:p-6 shadow-xl space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800/80 pb-3">
        <div className="flex items-center space-x-2">
          <div className="p-2 bg-indigo-600/20 text-indigo-400 border border-indigo-500/30 rounded-xl">
            <Sparkles size={20} />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              Gemini AI Market Intelligence
            </h3>
            <p className="text-xs text-slate-400">
              Automated quantitative analysis & technical insights for {stock.symbol}
            </p>
          </div>
        </div>

        {/* Tab Switcher */}
        <div className="flex bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs">
          <button
            onClick={() => setActiveTab("report")}
            className={`px-3 py-1.5 font-semibold rounded-lg transition-all ${
              activeTab === "report" ? "bg-indigo-600 text-white" : "text-slate-400 hover:text-slate-200"
            }`}
          >
            Deep Report
          </button>
          <button
            onClick={() => setActiveTab("chat")}
            className={`px-3 py-1.5 font-semibold rounded-lg transition-all ${
              activeTab === "chat" ? "bg-indigo-600 text-white" : "text-slate-400 hover:text-slate-200"
            }`}
          >
            Ask AI Assistant
          </button>
        </div>
      </div>

      {/* TAB 1: REPORT */}
      {activeTab === "report" && (
        <div className="space-y-4 text-xs">
          {!report && !loadingReport && (
            <div className="text-center py-8 bg-slate-950/60 border border-slate-800 rounded-xl p-6 space-y-3">
              <Bot size={36} className="mx-auto text-indigo-400 animate-bounce" />
              <div className="text-sm font-bold text-slate-200">
                Generate Instant AI Technical & Fundamental Report
              </div>
              <p className="text-slate-400 max-w-md mx-auto">
                Analyzes live price action (${stock.price}), 24h change ({stock.changePercent}%), sector dynamics, and technical metrics using Gemini 3.6 Flash.
              </p>
              <button
                onClick={fetchDeepReport}
                id="generate-ai-report-btn"
                className="px-5 py-2.5 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-extrabold rounded-xl shadow-lg shadow-indigo-600/30 transition-all inline-flex items-center space-x-2"
              >
                <Sparkles size={16} />
                <span>Run Gemini AI Analysis</span>
              </button>
            </div>
          )}

          {loadingReport && (
            <div className="text-center py-12 bg-slate-950/60 border border-slate-800 rounded-xl p-6 space-y-3">
              <RefreshCw size={28} className="mx-auto text-indigo-400 animate-spin" />
              <div className="text-sm font-semibold text-slate-300">
                Evaluating Technical Indicators & News Sentiment for {stock.symbol}...
              </div>
            </div>
          )}

          {reportError && (
            <div className="p-4 bg-rose-950/40 border border-rose-800 text-rose-300 rounded-xl space-y-2">
              <div className="flex items-center space-x-2 font-bold text-sm">
                <AlertTriangle size={16} />
                <span>AI Service Notice</span>
              </div>
              <p>{reportError}</p>
            </div>
          )}

          {report && !loadingReport && (
            <div className="space-y-3">
              <div className="flex justify-between items-center bg-slate-950 p-2.5 rounded-xl border border-slate-800">
                <span className="text-slate-400 font-mono">
                  Report generated for {stock.name} ({stock.symbol}) at {formatCurrency(stock.price)}
                </span>
                <button
                  onClick={fetchDeepReport}
                  className="px-3 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1"
                >
                  <RefreshCw size={12} /> Re-analyze
                </button>
              </div>

              <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl text-slate-300 leading-relaxed space-y-3 whitespace-pre-line font-sans text-xs md:text-sm">
                {report}
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: INTERACTIVE CHAT */}
      {activeTab === "chat" && (
        <div className="space-y-3 text-xs">
          <div className="h-64 overflow-y-auto space-y-3 bg-slate-950 p-3 rounded-xl border border-slate-800">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`flex flex-col ${
                  m.sender === "user" ? "items-end" : "items-start"
                }`}
              >
                <div
                  className={`max-w-[85%] p-3 rounded-2xl whitespace-pre-line ${
                    m.sender === "user"
                      ? "bg-indigo-600 text-white rounded-br-none"
                      : "bg-slate-800 text-slate-200 border border-slate-700 rounded-bl-none"
                  }`}
                >
                  {m.text}
                </div>
                <span className="text-[10px] text-slate-500 mt-1 px-1">{m.time}</span>
              </div>
            ))}
            {loadingChat && (
              <div className="flex items-center space-x-2 text-slate-400 italic">
                <RefreshCw size={14} className="animate-spin" />
                <span>AI is formulating market response...</span>
              </div>
            )}
          </div>

          <form onSubmit={handleSendChatMessage} className="flex gap-2">
            <input
              type="text"
              placeholder={`Ask AI about ${stock.symbol} target price, RSI level, or trading setup...`}
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              id="ai-chat-input"
              className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-100 text-xs focus:outline-none focus:border-indigo-500"
            />
            <button
              type="submit"
              disabled={loadingChat || !chatInput.trim()}
              id="ai-chat-send-btn"
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-bold rounded-xl transition-all flex items-center justify-center"
            >
              <Send size={15} />
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

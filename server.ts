import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";
import { createServer as createViteServer } from "vite";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini Client
const getGeminiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
};

// Health Check Endpoint
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// Gemini AI Stock Analysis Endpoint
app.post("/api/stock-analysis", async (req, res) => {
  try {
    const { symbol, name, price, changePercent, period, technicals, promptType } = req.body;

    const ai = getGeminiClient();
    if (!ai) {
      return res.status(503).json({
        error: "Gemini API key is missing. Please configure GEMINI_API_KEY in Secrets panel.",
      });
    }

    let systemInstruction = `You are an expert financial analyst and quantitative market strategist. 
Provide concise, actionable, and structured insights for traders and investors. 
Format your responses with clear markdown headings, key metrics, technical breakdown, risk analysis, and trading recommendations.`;

    let userPrompt = "";

    if (promptType === "deep-analysis") {
      userPrompt = `Perform a comprehensive technical and fundamental analysis for ${name} (${symbol}).
Current Stock Price: $${price} (${changePercent >= 0 ? "+" : ""}${changePercent}% today).
Time Horizon Examined: ${period || "1 Month"}.
Technical Overview provided:
- MA20 vs MA50 alignment
- RSI indicator level
- Support & Resistance levels

Please structure your report as follows:
1. **Executive Overview**: Market sentiment & headline narrative.
2. **Technical & Chart Patterns**: Momentum, key resistance/support levels, and breakout potential.
3. **Fundamental Strengths & Drivers**: Earnings catalysts, valuation, growth vectors.
4. **Key Risks & Bear Case**: Downside catalysts to monitor.
5. **Analyst Consensus & Outlook**: Short-term target range and overall stance (Bullish/Neutral/Bearish).`;
    } else if (promptType === "chat") {
      const userMessage = req.body.userMessage;
      userPrompt = `The user is asking about ${name} (${symbol}) currently trading at $${price} (${changePercent}%):
"${userMessage}"

Provide a clear, helpful, expert answer based on market data and financial principles.`;
    } else {
      userPrompt = `Provide 3 quick key takeaways and technical signal summary for ${name} (${symbol}) priced at $${price} (${changePercent}%).`;
    }

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: userPrompt,
      config: {
        systemInstruction,
        temperature: 0.7,
      },
    });

    res.json({
      analysis: response.text,
      symbol,
      timestamp: new Date().toISOString(),
    });
  } catch (error: any) {
    console.error("Gemini API Error:", error);
    res.status(500).json({ error: error.message || "Failed to generate stock analysis" });
  }
});

async function startServer() {
  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`🚀 Stock Market Analytics Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();

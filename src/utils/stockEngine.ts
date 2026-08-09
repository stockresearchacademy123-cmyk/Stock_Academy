import { HistoricalPoint, TimeFrame, TechnicalIndicatorsState } from "../types";

// Number Formatters
export const formatCurrency = (val: number, decimals: number = 2): string => {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(val);
};

export const formatPercent = (val: number, decimals: number = 2): string => {
  const sign = val > 0 ? "+" : "";
  return `${sign}${val.toFixed(decimals)}%`;
};

export const formatLargeNumber = (num: number): string => {
  if (num >= 1e12) return `$${(num / 1e12).toFixed(2)}T`;
  if (num >= 1e9) return `$${(num / 1e9).toFixed(2)}B`;
  if (num >= 1e6) return `$${(num / 1e6).toFixed(2)}M`;
  if (num >= 1e3) return `$${(num / 1e3).toFixed(2)}K`;
  return `$${num.toFixed(2)}`;
};

export const formatVolume = (num: number): string => {
  if (num >= 1e9) return `${(num / 1e9).toFixed(2)}B`;
  if (num >= 1e6) return `${(num / 1e6).toFixed(2)}M`;
  if (num >= 1e3) return `${(num / 1e3).toFixed(2)}K`;
  return num.toLocaleString();
};

// Technical Analysis Calculations
export function calculateMovingAverage(data: number[], windowSize: number): (number | undefined)[] {
  const result: (number | undefined)[] = [];
  for (let i = 0; i < data.length; i++) {
    if (i < windowSize - 1) {
      result.push(undefined);
    } else {
      const slice = data.slice(i - windowSize + 1, i + 1);
      const sum = slice.reduce((a, b) => a + b, 0);
      result.push(Number((sum / windowSize).toFixed(2)));
    }
  }
  return result;
}

export function calculateRSI(prices: number[], period: number = 14): (number | undefined)[] {
  const rsiValues: (number | undefined)[] = [];
  if (prices.length < period + 1) return prices.map(() => undefined);

  let gains = 0;
  let losses = 0;

  for (let i = 1; i <= period; i++) {
    const diff = prices[i] - prices[i - 1];
    if (diff >= 0) gains += diff;
    else losses -= diff;
  }

  let avgGain = gains / period;
  let avgLoss = losses / period;

  rsiValues.push(...Array(period).fill(undefined));

  let rs = avgLoss === 0 ? 100 : avgGain / avgLoss;
  let firstRsi = 100 - 100 / (1 + rs);
  rsiValues.push(Number(firstRsi.toFixed(2)));

  for (let i = period + 1; i < prices.length; i++) {
    const diff = prices[i] - prices[i - 1];
    const gain = diff >= 0 ? diff : 0;
    const loss = diff < 0 ? -diff : 0;

    avgGain = (avgGain * (period - 1) + gain) / period;
    avgLoss = (avgLoss * (period - 1) + loss) / period;

    rs = avgLoss === 0 ? 100 : avgGain / avgLoss;
    const rsi = 100 - 100 / (1 + rs);
    rsiValues.push(Number(rsi.toFixed(2)));
  }

  return rsiValues;
}

export function calculateBollingerBands(prices: number[], period: number = 20, multiplier: number = 2) {
  const upperBands: (number | undefined)[] = [];
  const lowerBands: (number | undefined)[] = [];
  const ma = calculateMovingAverage(prices, period);

  for (let i = 0; i < prices.length; i++) {
    const currentMa = ma[i];
    if (currentMa === undefined) {
      upperBands.push(undefined);
      lowerBands.push(undefined);
    } else {
      const slice = prices.slice(i - period + 1, i + 1);
      const variance = slice.reduce((acc, val) => acc + Math.pow(val - currentMa, 2), 0) / period;
      const stdDev = Math.sqrt(variance);
      upperBands.push(Number((currentMa + stdDev * multiplier).toFixed(2)));
      lowerBands.push(Number((currentMa - stdDev * multiplier).toFixed(2)));
    }
  }

  return { upperBands, lowerBands };
}

// Generate Historical Data for Stock
export function generateHistoricalPoints(
  basePrice: number,
  timeframe: TimeFrame,
  volatility: number = 0.015
): HistoricalPoint[] {
  let count = 30;
  let labelFormat: (i: number, total: number) => string;

  switch (timeframe) {
    case "1D":
      count = 78; // 6.5 hours trading in 5-min intervals
      labelFormat = (i) => {
        const totalMinutes = 9 * 60 + 30 + i * 5;
        const h = Math.floor(totalMinutes / 60);
        const m = totalMinutes % 60;
        const ampm = h >= 12 ? "PM" : "AM";
        const displayH = h > 12 ? h - 12 : h;
        return `${displayH}:${m < 10 ? "0" + m : m} ${ampm}`;
      };
      break;
    case "1W":
      count = 35; // 7 days * 5 slots
      labelFormat = (i) => {
        const day = Math.floor(i / 5) + 1;
        return `Day ${day}`;
      };
      break;
    case "1M":
      count = 30;
      labelFormat = (i) => `Day ${i + 1}`;
      break;
    case "3M":
      count = 60;
      labelFormat = (i) => `Wk ${Math.floor(i / 5) + 1}`;
      break;
    case "1Y":
      count = 52;
      labelFormat = (i) => `Wk ${i + 1}`;
      break;
    case "5Y":
      count = 60; // 60 months
      labelFormat = (i) => `M${i + 1}`;
      break;
    case "MAX":
      count = 100;
      labelFormat = (i) => `Qtr ${Math.floor(i / 2) + 1}`;
      break;
  }

  const points: HistoricalPoint[] = [];
  let currentPrice = basePrice * (1 - (Math.random() * 0.1 - 0.03)); // Start slightly offset

  const prices: number[] = [];

  for (let i = 0; i < count; i++) {
    const randomFactor = (Math.random() - 0.48) * volatility * 2;
    const open = Number(currentPrice.toFixed(2));
    currentPrice = currentPrice * (1 + randomFactor);
    const close = Number(currentPrice.toFixed(2));

    const high = Number((Math.max(open, close) * (1 + Math.random() * 0.008)).toFixed(2));
    const low = Number((Math.min(open, close) * (1 - Math.random() * 0.008)).toFixed(2));
    const volume = Math.floor((Math.random() * 0.8 + 0.6) * 1500000);

    prices.push(close);

    points.push({
      timestamp: new Date(Date.now() - (count - i) * 3600000 * 4).toISOString(),
      displayTime: labelFormat(i, count),
      price: close,
      open,
      high,
      low,
      close,
      volume,
    });
  }

  // Enrich with MA20, MA50, RSI, Bollinger Bands
  const ma20List = calculateMovingAverage(prices, 20);
  const ma50List = calculateMovingAverage(prices, 50);
  const rsiList = calculateRSI(prices, 14);
  const { upperBands, lowerBands } = calculateBollingerBands(prices, 20, 2);

  return points.map((pt, idx) => ({
    ...pt,
    ma20: ma20List[idx],
    ma50: ma50List[idx],
    rsi: rsiList[idx],
    upperBand: upperBands[idx],
    lowerBand: lowerBands[idx],
  }));
}

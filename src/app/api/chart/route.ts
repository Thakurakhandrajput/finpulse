import { NextRequest, NextResponse } from "next/server";
import {
  ALL_ASSETS,
  generateHistoricalSeries,
} from "@/lib/market-data";
import { PricePoint, Timeframe } from "@/types/market";

const YAHOO_SYMBOL_MAP: Record<string, string> = {
  "nifty-50": "^NSEI",
  sensex: "^BSESN",
  "sp-500": "^GSPC",
  nasdaq: "^IXIC",
  reliance: "RELIANCE.NS",
  tcs: "TCS.NS",
  hdfcbank: "HDFCBANK.NS",
  infy: "INFY.NS",
  nvda: "NVDA",
  aapl: "AAPL",
  tsla: "TSLA",
  msft: "MSFT",
};

const YAHOO_PARAMS: Record<Timeframe, { interval: string; range: string }> = {
  "1D": { interval: "15m", range: "1d" },
  "1W": { interval: "1h", range: "5d" },
  "1M": { interval: "1d", range: "1mo" },
  "1Y": { interval: "1wk", range: "1y" },
  ALL: { interval: "1mo", range: "5y" },
};

const COINGECKO_DAYS: Record<Timeframe, string> = {
  "1D": "1",
  "1W": "7",
  "1M": "30",
  "1Y": "365",
  ALL: "max",
};

function formatTimeLabel(tsMs: number, tf: Timeframe): string {
  const d = new Date(tsMs);
  if (tf === "1D") {
    return d.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
    });
  }
  if (tf === "1W" || tf === "1M") {
    return d.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });
  }
  return d.toLocaleDateString("en-US", {
    month: "short",
    year: "2-digit",
  });
}

function downsample<T>(arr: T[], maxPoints = 64): T[] {
  if (arr.length <= maxPoints) return arr;
  const step = Math.ceil(arr.length / maxPoints);
  const res = arr.filter((_, i) => i % step === 0);
  if (res[res.length - 1] !== arr[arr.length - 1]) {
    res.push(arr[arr.length - 1]);
  }
  return res;
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id") || "";
  const symbolParam = searchParams.get("symbol") || id;
  const type = searchParams.get("type") || "stock";
  const tf = (searchParams.get("tf") || "1D") as Timeframe;

  try {
    if (type === "crypto") {
      const cgId = id.toLowerCase();
      const days = COINGECKO_DAYS[tf] || "1";
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 4500);
      const res = await fetch(
        `https://api.coingecko.com/api/v3/coins/${encodeURIComponent(
          cgId
        )}/market_chart?vs_currency=usd&days=${days}`,
        {
          signal: controller.signal,
          headers: { Accept: "application/json" },
          next: { revalidate: 60 },
        }
      );
      clearTimeout(timer);

      if (res.ok) {
        const json = await res.json();
        const prices = json?.prices as Array<[number, number]> | undefined;
        if (Array.isArray(prices) && prices.length > 2) {
          const sampled = downsample(prices, 60);
          const points: PricePoint[] = sampled.map(([ts, p]) => ({
            time: formatTimeLabel(ts, tf),
            price: Number(p.toFixed(p < 1 ? 4 : p < 10 ? 3 : 2)),
          }));
          return NextResponse.json({ points, live: true });
        }
      }
    } else {
      const yahooSym = YAHOO_SYMBOL_MAP[id] || symbolParam;
      const cfg = YAHOO_PARAMS[tf] || YAHOO_PARAMS["1D"];
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 4500);
      const res = await fetch(
        `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(
          yahooSym
        )}?interval=${cfg.interval}&range=${cfg.range}`,
        {
          signal: controller.signal,
          headers: { "User-Agent": "Mozilla/5.0" },
          next: { revalidate: 60 },
        }
      );
      clearTimeout(timer);

      if (res.ok) {
        const json = await res.json();
        const result = json?.chart?.result?.[0];
        const timestamps: number[] = result?.timestamp ?? [];
        const closes: Array<number | null> =
          result?.indicators?.quote?.[0]?.close ?? [];

        const raw: PricePoint[] = [];
        for (let i = 0; i < timestamps.length; i++) {
          const c = closes[i];
          if (typeof c === "number" && !Number.isNaN(c)) {
            raw.push({
              time: formatTimeLabel(timestamps[i] * 1000, tf),
              price: Number(c.toFixed(c < 10 ? 4 : 2)),
            });
          }
        }
        if (raw.length > 2) {
          return NextResponse.json({
            points: downsample(raw, 64),
            live: true,
          });
        }
      }
    }
  } catch {
    // fall through to deterministic fallback
  }

  const asset = ALL_ASSETS.find((a) => a.id === id);
  const points = asset ? generateHistoricalSeries(asset, tf) : [];
  return NextResponse.json({ points, live: false });
}

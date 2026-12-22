import { NextResponse } from "next/server";
import {
  CRYPTO_DATA,
  INDICES_DATA,
  STOCKS_DATA,
} from "@/lib/market-data";
import { DEFAULT_FX_RATES } from "@/lib/currency";
import { Asset } from "@/types/market";

interface CoinGeckoMarket {
  id: string;
  current_price: number;
  price_change_24h: number;
  price_change_percentage_24h: number;
  market_cap: number;
  total_volume: number;
  high_24h: number;
  low_24h: number;
  circulating_supply: number;
  ath?: number;
  image: string;
  sparkline_in_7d?: { price: number[] };
}

function formatCompact(num: number, prefix = "$"): string {
  if (!num || Number.isNaN(num)) return "—";
  if (num >= 1e12) return `${prefix}${(num / 1e12).toFixed(2)}T`;
  if (num >= 1e9) return `${prefix}${(num / 1e9).toFixed(2)}B`;
  if (num >= 1e6) return `${prefix}${(num / 1e6).toFixed(2)}M`;
  return `${prefix}${num.toLocaleString()}`;
}

async function fetchLiveFxRates(): Promise<Record<string, number>> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3000);
    const res = await fetch("https://open.er-api.com/v6/latest/USD", {
      signal: controller.signal,
      next: { revalidate: 3600 },
    });
    clearTimeout(timer);
    if (!res.ok) return DEFAULT_FX_RATES;
    const json = await res.json();
    if (json?.result === "success" && json?.rates) {
      return {
        ...DEFAULT_FX_RATES,
        ...json.rates,
        USD: 1,
      };
    }
    return DEFAULT_FX_RATES;
  } catch {
    return DEFAULT_FX_RATES;
  }
}

async function fetchLiveCrypto(): Promise<{ data: Asset[]; live: boolean }> {
  try {
    const ids = CRYPTO_DATA.map((c) => c.id).join(",");
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3500);
    const res = await fetch(
      `https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&ids=${ids}&order=market_cap_desc&sparkline=true&price_change_percentage=24h`,
      {
        signal: controller.signal,
        headers: { Accept: "application/json" },
        next: { revalidate: 60 },
      }
    );
    clearTimeout(timer);

    if (!res.ok) return { data: CRYPTO_DATA, live: false };
    const json = (await res.json()) as CoinGeckoMarket[];
    if (!Array.isArray(json) || json.length === 0) {
      return { data: CRYPTO_DATA, live: false };
    }

    const byId = new Map(json.map((item) => [item.id, item]));
    const merged = CRYPTO_DATA.map((base) => {
      const live = byId.get(base.id);
      if (!live) return base;
      const spark = live.sparkline_in_7d?.price;
      const sampledSpark =
        spark && spark.length > 10
          ? spark.filter((_, idx) => idx % Math.ceil(spark.length / 12) === 0)
          : base.sparkline;

      return {
        ...base,
        price: live.current_price ?? base.price,
        change: live.price_change_24h ?? base.change,
        changePercent:
          live.price_change_percentage_24h ?? base.changePercent,
        marketCap: live.market_cap
          ? formatCompact(live.market_cap, "$")
          : base.marketCap,
        marketCapUsd: live.market_cap
          ? Number((live.market_cap / 1e9).toFixed(2))
          : base.marketCapUsd,
        volume24h: live.total_volume
          ? formatCompact(live.total_volume, "$")
          : base.volume24h,
        dayHigh: live.high_24h ?? base.dayHigh,
        dayLow: live.low_24h ?? base.dayLow,
        ath: live.ath ?? base.ath,
        image: live.image ?? base.image,
        sparkline: sampledSpark,
      };
    });

    return { data: merged, live: true };
  } catch {
    return { data: CRYPTO_DATA, live: false };
  }
}

const YAHOO_SYMBOL_MAP: Record<string, string> = {
  "nifty-50": "^NSEI",
  sensex: "^BSESN",
  "sp-500": "^GSPC",
  nasdaq: "^IXIC",
  "ftse-100": "^FTSE",
  dax: "^GDAXI",
  "nikkei-225": "^N225",
  "hang-seng": "^HSI",
  reliance: "RELIANCE.NS",
  tcs: "TCS.NS",
  hdfcbank: "HDFCBANK.NS",
  infy: "INFY.NS",
  icicibank: "ICICIBANK.NS",
  nvda: "NVDA",
  aapl: "AAPL",
  tsla: "TSLA",
  msft: "MSFT",
  amzn: "AMZN",
  googl: "GOOGL",
  meta: "META",
  avgo: "AVGO",
  "brk-b": "BRK-B",
  lly: "LLY",
  jpm: "JPM",
  asml: "ASML",
  nvo: "NVO",
  lvmh: "MC.PA",
  tsm: "TSM",
  tm: "TM",
  aramco: "2222.SR",
};

async function fetchYahooQuote(
  asset: Asset
): Promise<{ asset: Asset; live: boolean }> {
  const yahooSym = YAHOO_SYMBOL_MAP[asset.id];
  if (!yahooSym) return { asset, live: false };

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3000);
    const res = await fetch(
      `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(
        yahooSym
      )}?interval=1h&range=1d`,
      {
        signal: controller.signal,
        headers: {
          "User-Agent": "Mozilla/5.0",
        },
        next: { revalidate: 60 },
      }
    );
    clearTimeout(timer);
    if (!res.ok) return { asset, live: false };

    const json = await res.json();
    const result = json?.chart?.result?.[0];
    const meta = result?.meta;
    if (!meta || typeof meta.regularMarketPrice !== "number") {
      return { asset, live: false };
    }

    const price = meta.regularMarketPrice;
    const prevClose = meta.chartPreviousClose ?? meta.previousClose ?? price;
    const change = price - prevClose;
    const changePercent = prevClose ? (change / prevClose) * 100 : 0;

    const closes: number[] =
      result?.indicators?.quote?.[0]?.close?.filter(
        (n: unknown): n is number => typeof n === "number"
      ) ?? [];

    return {
      asset: {
        ...asset,
        price: Number(price.toFixed(2)),
        change: Number(change.toFixed(2)),
        changePercent: Number(changePercent.toFixed(2)),
        dayHigh: meta.regularMarketDayHigh ?? asset.dayHigh,
        dayLow: meta.regularMarketDayLow ?? asset.dayLow,
        high52w: meta.fiftyTwoWeekHigh ?? asset.high52w,
        low52w: meta.fiftyTwoWeekLow ?? asset.low52w,
        sparkline: closes.length >= 4 ? closes.slice(-12) : asset.sparkline,
      },
      live: true,
    };
  } catch {
    return { asset, live: false };
  }
}

export async function GET() {
  const [cryptoRes, indicesRes, stocksRes, fxRates] = await Promise.all([
    fetchLiveCrypto(),
    Promise.all(INDICES_DATA.map(fetchYahooQuote)),
    Promise.all(STOCKS_DATA.map(fetchYahooQuote)),
    fetchLiveFxRates(),
  ]);

  const anyLiveStocks =
    indicesRes.some((r) => r.live) || stocksRes.some((r) => r.live);

  return NextResponse.json({
    indices: indicesRes.map((r) => r.asset),
    stocks: stocksRes.map((r) => r.asset),
    crypto: cryptoRes.data,
    fxRates,
    liveFeeds: {
      crypto: cryptoRes.live,
      stocks: anyLiveStocks,
    },
    updatedAt: new Date().toISOString(),
  });
}

import { NextRequest, NextResponse } from "next/server";
import { ALL_ASSETS } from "@/lib/market-data";
import { Asset } from "@/types/market";

function formatCompact(num: number, prefix = "$"): string {
  if (!num || Number.isNaN(num)) return "—";
  if (num >= 1e12) return `${prefix}${(num / 1e12).toFixed(2)}T`;
  if (num >= 1e9) return `${prefix}${(num / 1e9).toFixed(2)}B`;
  if (num >= 1e6) return `${prefix}${(num / 1e6).toFixed(2)}M`;
  return `${prefix}${num.toLocaleString()}`;
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const rawId = decodeURIComponent(searchParams.get("id") || "");
  if (!rawId) {
    return NextResponse.json({ asset: null }, { status: 400 });
  }

  // Check curated list first
  const local = ALL_ASSETS.find((a) => a.id === rawId);
  if (local) {
    return NextResponse.json({ asset: local });
  }

  // Dynamic CoinGecko lookup (cg_<id>)
  if (rawId.startsWith("cg_")) {
    const cgId = rawId.slice(3);
    try {
      const res = await fetch(
        `https://api.coingecko.com/api/v3/coins/${encodeURIComponent(
          cgId
        )}?localization=false&tickers=false&community_data=false&developer_data=false`,
        { headers: { Accept: "application/json" } }
      );
      if (res.ok) {
        const c = await res.json();
        const md = c.market_data;
        const price = md?.current_price?.usd ?? 0;
        const asset: Asset = {
          id: rawId,
          symbol: String(c.symbol || cgId).toUpperCase(),
          name: c.name || cgId,
          type: "crypto",
          exchange: "CRYPTO",
          currency: "USD",
          price,
          change: md?.price_change_24h ?? 0,
          changePercent: md?.price_change_percentage_24h ?? 0,
          marketCap: md?.market_cap?.usd
            ? formatCompact(md.market_cap.usd, "$")
            : "—",
          volume24h: md?.total_volume?.usd
            ? formatCompact(md.total_volume.usd, "$")
            : "—",
          dayHigh: md?.high_24h?.usd ?? price,
          dayLow: md?.low_24h?.usd ?? price,
          high52w: md?.ath?.usd ?? price,
          low52w: md?.atl?.usd ?? price,
          circulatingSupply: md?.circulating_supply
            ? `${(md.circulating_supply / 1e6).toFixed(2)}M`
            : undefined,
          sector: (c.categories?.[0] as string) || "Cryptocurrency",
          description:
            (c.description?.en as string)
              ?.replace(/<[^>]+>/g, "")
              .slice(0, 320) ||
            `${c.name} live cryptocurrency market data and community discussion.`,
          sparkline: [price * 0.98, price * 0.99, price],
          logoColor: "#f59e0b",
          image: c.image?.small,
        };
        return NextResponse.json({ asset });
      }
    } catch {
      // fall through
    }
  }

  // Dynamic Yahoo Finance lookup (y_<symbol> or raw symbol)
  const yahooSym = rawId.startsWith("y_") ? rawId.slice(2) : rawId;
  try {
    const res = await fetch(
      `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(
        yahooSym
      )}?interval=1h&range=1d`,
      { headers: { "User-Agent": "Mozilla/5.0" } }
    );
    if (res.ok) {
      const json = await res.json();
      const result = json?.chart?.result?.[0];
      const meta = result?.meta;
      if (meta && typeof meta.regularMarketPrice === "number") {
        const price = meta.regularMarketPrice;
        const prev = meta.chartPreviousClose ?? meta.previousClose ?? price;
        const change = price - prev;
        const changePercent = prev ? (change / prev) * 100 : 0;
        const currency = meta.currency === "INR" ? "INR" : "USD";
        const closes: number[] =
          result?.indicators?.quote?.[0]?.close?.filter(
            (n: unknown): n is number => typeof n === "number"
          ) ?? [];

        const asset: Asset = {
          id: rawId,
          symbol: meta.symbol || yahooSym,
          name: meta.shortName || meta.longName || yahooSym,
          type: meta.instrumentType === "INDEX" ? "index" : "stock",
          exchange: meta.exchangeName || "MARKET",
          currency,
          price: Number(price.toFixed(2)),
          change: Number(change.toFixed(2)),
          changePercent: Number(changePercent.toFixed(2)),
          volume24h: meta.regularMarketVolume
            ? formatCompact(meta.regularMarketVolume, "")
            : undefined,
          dayHigh: meta.regularMarketDayHigh ?? price,
          dayLow: meta.regularMarketDayLow ?? price,
          high52w: meta.fiftyTwoWeekHigh ?? price,
          low52w: meta.fiftyTwoWeekLow ?? price,
          sector: meta.instrumentType || "Equities",
          description: `Live market quote, historical performance chart, and investor discussion for ${
            meta.shortName || yahooSym
          } (${meta.symbol || yahooSym}).`,
          sparkline: closes.length >= 3 ? closes.slice(-10) : [prev, price],
          logoColor: currency === "INR" ? "#2563eb" : "#0f766e",
        };
        return NextResponse.json({ asset });
      }
    }
  } catch {
    // fall through
  }

  return NextResponse.json({ asset: null }, { status: 404 });
}

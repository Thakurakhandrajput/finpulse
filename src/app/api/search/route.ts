import { NextRequest, NextResponse } from "next/server";
import { ALL_ASSETS } from "@/lib/market-data";

export interface SearchResultItem {
  id: string;
  symbol: string;
  name: string;
  type: "stock" | "crypto" | "index";
  exchange?: string;
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const q = (searchParams.get("q") || "").trim();
  if (!q) {
    return NextResponse.json({ results: [] });
  }

  const lower = q.toLowerCase();
  const localMatches: SearchResultItem[] = ALL_ASSETS.filter(
    (a) =>
      a.symbol.toLowerCase().includes(lower) ||
      a.name.toLowerCase().includes(lower) ||
      a.sector.toLowerCase().includes(lower)
  ).map((a) => ({
    id: a.id,
    symbol: a.symbol,
    name: a.name,
    type: a.type,
    exchange: a.exchange,
  }));

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3000);

    const [yahooRes, cgRes] = await Promise.allSettled([
      fetch(
        `https://query1.finance.yahoo.com/v1/finance/search?q=${encodeURIComponent(
          q
        )}&quotesCount=6&newsCount=0`,
        {
          signal: controller.signal,
          headers: { "User-Agent": "Mozilla/5.0" },
        }
      ),
      fetch(
        `https://api.coingecko.com/api/v3/search?query=${encodeURIComponent(q)}`,
        {
          signal: controller.signal,
          headers: { Accept: "application/json" },
        }
      ),
    ]);
    clearTimeout(timer);

    const remote: SearchResultItem[] = [];

    if (yahooRes.status === "fulfilled" && yahooRes.value.ok) {
      const yJson = await yahooRes.value.json();
      const quotes = Array.isArray(yJson?.quotes) ? yJson.quotes : [];
      for (const item of quotes.slice(0, 5)) {
        if (!item.symbol || (!item.shortname && !item.longname)) continue;
        const qt = String(item.quoteType || "").toUpperCase();
        if (qt !== "EQUITY" && qt !== "INDEX" && qt !== "ETF") continue;
        remote.push({
          id: `y_${item.symbol}`,
          symbol: item.symbol,
          name: item.shortname || item.longname,
          type: qt === "INDEX" ? "index" : "stock",
          exchange: item.exchDisp || item.exchange,
        });
      }
    }

    if (cgRes.status === "fulfilled" && cgRes.value.ok) {
      const cJson = await cgRes.value.json();
      const coins = Array.isArray(cJson?.coins) ? cJson.coins : [];
      for (const coin of coins.slice(0, 4)) {
        if (!coin.id || !coin.symbol) continue;
        remote.push({
          id: `cg_${coin.id}`,
          symbol: String(coin.symbol).toUpperCase(),
          name: coin.name,
          type: "crypto",
          exchange: "CRYPTO",
        });
      }
    }

    const seen = new Set(localMatches.map((m) => m.symbol.toLowerCase()));
    const combined = [...localMatches];
    for (const r of remote) {
      if (!seen.has(r.symbol.toLowerCase())) {
        seen.add(r.symbol.toLowerCase());
        combined.push(r);
      }
    }

    return NextResponse.json({ results: combined.slice(0, 10) });
  } catch {
    return NextResponse.json({ results: localMatches.slice(0, 8) });
  }
}

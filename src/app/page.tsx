"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Bitcoin,
  Flame,
  MessageSquare,
  Sparkles,
  Star,
  TrendingDown,
  TrendingUp,
  Trophy,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { Sparkline } from "@/components/Sparkline";
import { InteractiveChart } from "@/components/InteractiveChart";
import { NewsSection } from "@/components/NewsSection";
import { AdBanner } from "@/components/AdBanner";
import { Asset, MarketRegion } from "@/types/market";

export default function HomePage() {
  const {
    indices,
    stocks,
    crypto,
    allAssets,
    user,
    toggleWatchlist,
    getCommentsForAsset,
    formatPrice,
  } = useApp();

  const [spotlightId, setSpotlightId] = useState("bitcoin");
  const [stockFilter, setStockFilter] = useState<"ALL" | MarketRegion>("ALL");
  const [moverTab, setMoverTab] = useState<"gainers" | "losers">("gainers");

  const spotlightAsset = useMemo(
    () => allAssets.find((a) => a.id === spotlightId) || crypto[0] || indices[0],
    [allAssets, spotlightId, crypto, indices]
  );

  const filteredStocks = useMemo(() => {
    if (stockFilter === "ALL") return stocks;
    return stocks.filter((s) => s.region === stockFilter);
  }, [stocks, stockFilter]);

  const topMovers = useMemo(() => {
    const combined = [...stocks, ...crypto];
    if (moverTab === "gainers") {
      return combined
        .sort((a, b) => b.changePercent - a.changePercent)
        .slice(0, 5);
    }
    return combined
      .sort((a, b) => a.changePercent - b.changePercent)
      .slice(0, 5);
  }, [stocks, crypto, moverTab]);

  const watchlistAssets = useMemo(() => {
    if (!user) return [crypto[0], stocks[0], stocks[4]].filter(Boolean);
    return allAssets.filter((a) => user.watchlist.includes(a.id));
  }, [user, allAssets, crypto, stocks]);

  const renderMobileAssetCard = (asset: Asset) => {
    const pos = asset.changePercent >= 0;
    const inWatchlist = user?.watchlist.includes(asset.id);
    const commentCount = getCommentsForAsset(asset.id).length;

    return (
      <div
        key={asset.id}
        className="p-3.5 border-b border-slate-100 last:border-0 flex items-center justify-between gap-2.5 active:bg-slate-50"
      >
        <Link
          href={`/asset/${asset.id}`}
          className="flex items-center gap-2.5 min-w-0 flex-1"
        >
          <div
            className="w-9 h-9 rounded-xl text-white text-xs font-bold flex items-center justify-center shrink-0 shadow-xs"
            style={{ backgroundColor: asset.logoColor }}
          >
            {asset.symbol.replace(".NS", "").slice(0, 3)}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="text-sm font-bold text-slate-900 truncate">
                {asset.symbol}
              </span>
              {asset.exchange && (
                <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-slate-100 text-slate-500">
                  {asset.exchange}
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500 truncate">{asset.name}</p>
          </div>
        </Link>

        <div className="shrink-0">
          <Sparkline data={asset.sparkline} positive={pos} width={54} height={24} />
        </div>

        <div className="text-right shrink-0">
          <Link href={`/asset/${asset.id}`} className="block">
            <p className="text-sm font-bold font-mono text-slate-900">
              {formatPrice(asset.price, asset.currency)}
            </p>
            <p
              className={`text-xs font-semibold ${
                pos ? "text-emerald-600" : "text-red-600"
              }`}
            >
              {pos ? "+" : ""}
              {asset.changePercent.toFixed(2)}%
            </p>
          </Link>
        </div>

        <div className="flex flex-col items-center gap-1 shrink-0 pl-1">
          <button
            onClick={() => toggleWatchlist(asset.id)}
            aria-label="Toggle watchlist"
            className={`p-1.5 rounded-lg cursor-pointer ${
              inWatchlist ? "text-amber-500 bg-amber-50" : "text-slate-400"
            }`}
          >
            <Star
              className="w-4 h-4"
              fill={inWatchlist ? "currentColor" : "none"}
            />
          </button>
          <Link
            href={`/asset/${asset.id}#comments`}
            className="inline-flex items-center gap-0.5 text-[10px] text-slate-400"
          >
            <MessageSquare className="w-3 h-3" />
            <span>{commentCount}</span>
          </Link>
        </div>
      </div>
    );
  };

  const renderAssetRow = (asset: Asset) => {
    const pos = asset.changePercent >= 0;
    const inWatchlist = user?.watchlist.includes(asset.id);
    const commentCount = getCommentsForAsset(asset.id).length;

    return (
      <tr
        key={asset.id}
        className="hover:bg-slate-50/80 transition-colors border-b border-slate-100 last:border-0"
      >
        <td className="py-3.5 pl-4 pr-2">
          <Link href={`/asset/${asset.id}`} className="flex items-center gap-3">
            <div
              className="w-9 h-9 rounded-xl text-white text-xs font-bold flex items-center justify-center shrink-0 shadow-xs"
              style={{ backgroundColor: asset.logoColor }}
            >
              {asset.symbol.replace(".NS", "").slice(0, 3)}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="text-sm font-bold text-slate-900 truncate">
                  {asset.symbol}
                </span>
                {asset.exchange && (
                  <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-slate-100 text-slate-500">
                    {asset.exchange}
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500 truncate max-w-[170px] sm:max-w-[220px]">
                {asset.name}
              </p>
            </div>
          </Link>
        </td>

        <td className="py-3.5 px-3 text-right font-mono text-sm font-semibold text-slate-900 whitespace-nowrap">
          <Link href={`/asset/${asset.id}`}>
            {formatPrice(asset.price, asset.currency)}
          </Link>
        </td>

        <td className="py-3.5 px-3 text-right whitespace-nowrap">
          <span
            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold ${
              pos
                ? "bg-emerald-50 text-emerald-700"
                : "bg-red-50 text-red-700"
            }`}
          >
            {pos ? (
              <TrendingUp className="w-3 h-3" />
            ) : (
              <TrendingDown className="w-3 h-3" />
            )}
            {pos ? "+" : ""}
            {asset.changePercent.toFixed(2)}%
          </span>
        </td>

        <td className="py-3.5 px-3 text-right text-xs font-medium text-slate-600 hidden md:table-cell whitespace-nowrap">
          {asset.marketCap || "—"}
        </td>

        <td className="py-3.5 px-3 text-right text-xs font-medium text-slate-600 hidden lg:table-cell whitespace-nowrap">
          {asset.type === "stock"
            ? asset.peRatio ?? "—"
            : asset.volume24h ?? "—"}
        </td>

        <td className="py-3.5 px-3 hidden sm:table-cell">
          <div className="flex justify-end">
            <Sparkline data={asset.sparkline} positive={pos} />
          </div>
        </td>

        <td className="py-3.5 pl-2 pr-4 text-right whitespace-nowrap">
          <div className="inline-flex items-center gap-1.5">
            <Link
              href={`/asset/${asset.id}#comments`}
              className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs text-slate-500 hover:text-blue-600 hover:bg-blue-50 transition-colors"
              title="View comments"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>{commentCount}</span>
            </Link>
            <button
              onClick={() => toggleWatchlist(asset.id)}
              title={
                inWatchlist ? "Remove from watchlist" : "Add to watchlist"
              }
              className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                inWatchlist
                  ? "text-amber-500 bg-amber-50"
                  : "text-slate-400 hover:text-amber-500 hover:bg-slate-100"
              }`}
            >
              <Star
                className="w-4 h-4"
                fill={inWatchlist ? "currentColor" : "none"}
              />
            </button>
          </div>
        </td>
      </tr>
    );
  };

  return (
    <div className="max-w-7xl mx-auto px-3.5 sm:px-6 py-4 sm:py-6 space-y-6 sm:space-y-8">
      {/* Mobile Quick Live Ticker */}
      <div className="sm:hidden flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
        {[...indices.slice(0, 2), ...crypto.slice(0, 3)].map((t) => {
          const pos = t.changePercent >= 0;
          return (
            <Link
              key={`tick-${t.id}`}
              href={`/asset/${t.id}`}
              className="shrink-0 inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white border border-slate-200 text-xs shadow-2xs"
            >
              <span className="font-bold text-slate-900">{t.symbol}</span>
              <span className="font-mono text-slate-700">
                {formatPrice(t.price, t.currency)}
              </span>
              <span
                className={`font-semibold ${
                  pos ? "text-emerald-600" : "text-red-600"
                }`}
              >
                {pos ? "+" : ""}
                {t.changePercent.toFixed(2)}%
              </span>
            </Link>
          );
        })}
      </div>

      {/* Hero Banner */}
      <section className="rounded-3xl bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 text-white p-5 sm:p-7 shadow-lg border border-slate-800/80 flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/10 text-[11px] font-semibold text-blue-200">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            Live Global Equities • Crypto • Multi-Currency • AI Research
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Global Markets, Wealth Rankings &{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-emerald-400">
              AI Insights
            </span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            Track India, US, Europe & Asia stocks, top cryptocurrencies, real-time richest companies & billionaires, and native local-language market news.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Link
            href="/rankings"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-extrabold transition-colors"
          >
            <Trophy className="w-4 h-4" /> Rankings
          </Link>
          <Link
            href="/ai"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-extrabold transition-colors"
          >
            <Sparkles className="w-4 h-4" /> Ask FinPulse AI
          </Link>
        </div>
      </section>

      {/* Market Indices Strip */}
      <section aria-label="Market Indices">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {indices.map((idx) => {
            const pos = idx.changePercent >= 0;
            return (
              <Link
                key={idx.id}
                href={`/asset/${idx.id}`}
                className="bg-white rounded-2xl border border-slate-200 p-3 sm:p-4 hover:border-blue-300 hover:shadow-md transition-all flex items-center justify-between gap-1.5 sm:gap-2"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-1">
                    <span className="text-[11px] sm:text-xs font-bold text-slate-500 uppercase tracking-wide truncate">
                      {idx.symbol}
                    </span>
                    <span className="text-[10px] text-slate-400 hidden sm:inline">
                      {idx.exchange}
                    </span>
                  </div>
                  <p className="text-sm sm:text-lg font-bold text-slate-900 mt-0.5 font-mono truncate">
                    {formatPrice(idx.price, idx.currency)}
                  </p>
                  <p
                    className={`text-[11px] sm:text-xs font-semibold mt-0.5 ${
                      pos ? "text-emerald-600" : "text-red-600"
                    }`}
                  >
                    {pos ? "+" : ""}
                    {idx.changePercent.toFixed(2)}%
                  </p>
                </div>
                <div className="shrink-0">
                  <Sparkline
                    data={idx.sparkline}
                    positive={pos}
                    width={52}
                    height={24}
                  />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Spotlight Chart + Movers/Watchlist Sidebar */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 w-full sm:w-auto">
              {[
                { id: "bitcoin", label: "Bitcoin (BTC)" },
                { id: "nifty-50", label: "NIFTY 50" },
                { id: "reliance", label: "RELIANCE" },
                { id: "nvda", label: "NVIDIA" },
                { id: "ethereum", label: "Ethereum" },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setSpotlightId(tab.id)}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    spotlightId === tab.id
                      ? "bg-blue-600 text-white shadow-xs"
                      : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {spotlightAsset && (
              <Link
                href={`/asset/${spotlightAsset.id}`}
                className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700"
              >
                Full Details & Comments <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            )}
          </div>

          {spotlightAsset && <InteractiveChart asset={spotlightAsset} />}
        </div>

        {/* Right Sidebar: Top Movers + Watchlist */}
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Flame className="w-4 h-4 text-orange-500" />
                <h2 className="text-sm font-bold text-slate-900">
                  Market Movers
                </h2>
              </div>
              <div className="flex items-center gap-1 bg-slate-100 p-0.5 rounded-lg">
                <button
                  onClick={() => setMoverTab("gainers")}
                  className={`px-2 py-0.5 text-[11px] font-semibold rounded-md cursor-pointer transition-colors ${
                    moverTab === "gainers"
                      ? "bg-white text-emerald-700 shadow-2xs"
                      : "text-slate-500"
                  }`}
                >
                  Gainers
                </button>
                <button
                  onClick={() => setMoverTab("losers")}
                  className={`px-2 py-0.5 text-[11px] font-semibold rounded-md cursor-pointer transition-colors ${
                    moverTab === "losers"
                      ? "bg-white text-red-700 shadow-2xs"
                      : "text-slate-500"
                  }`}
                >
                  Losers
                </button>
              </div>
            </div>
            <div className="space-y-2.5">
              {topMovers.map((m) => {
                const pos = m.changePercent >= 0;
                return (
                  <Link
                    key={m.id}
                    href={`/asset/${m.id}`}
                    className="flex items-center justify-between p-2 rounded-xl hover:bg-slate-50 transition-colors"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div
                        className="w-8 h-8 rounded-lg text-white text-[11px] font-bold flex items-center justify-center shrink-0"
                        style={{ backgroundColor: m.logoColor }}
                      >
                        {m.symbol.replace(".NS", "").slice(0, 3)}
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-900 truncate">
                          {m.symbol}
                        </p>
                        <p className="text-[11px] text-slate-500 truncate">
                          {m.name}
                        </p>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-xs font-bold font-mono text-slate-900">
                        {formatPrice(m.price, m.currency)}
                      </p>
                      <p
                        className={`text-[11px] font-semibold ${
                          pos ? "text-emerald-600" : "text-red-600"
                        }`}
                      >
                        {pos ? "+" : ""}
                        {m.changePercent.toFixed(2)}%
                      </p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Star className="w-4 h-4 text-amber-500" fill="currentColor" />
                <h2 className="text-sm font-bold text-slate-900">
                  {user ? "Your Watchlist" : "Featured Watchlist"}
                </h2>
              </div>
              <Link
                href="/profile"
                className="text-xs font-semibold text-blue-600 hover:underline"
              >
                Manage
              </Link>
            </div>
            <div className="space-y-2">
              {watchlistAssets.length === 0 ? (
                <p className="text-xs text-slate-400 py-3 text-center">
                  Star any stock or crypto to track it here.
                </p>
              ) : (
                watchlistAssets.slice(0, 4).map((w) => {
                  const pos = w.changePercent >= 0;
                  return (
                    <Link
                      key={w.id}
                      href={`/asset/${w.id}`}
                      className="flex items-center justify-between p-2 rounded-xl hover:bg-slate-50 transition-colors"
                    >
                      <span className="text-xs font-bold text-slate-800">
                        {w.symbol}
                      </span>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono text-slate-700">
                          {formatPrice(w.price, w.currency)}
                        </span>
                        <span
                          className={`text-[11px] font-semibold ${
                            pos ? "text-emerald-600" : "text-red-600"
                          }`}
                        >
                          {pos ? "+" : ""}
                          {w.changePercent.toFixed(2)}%
                        </span>
                      </div>
                    </Link>
                  );
                })
              )}
            </div>
          </div>

          <AdBanner variant="sidebar" adIndex={3} />
        </div>
      </section>

      {/* Quick Intelligence Strip: Rankings + AI Advisor */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Link
          href="/rankings"
          className="group bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 hover:border-amber-300 hover:shadow-sm transition-all flex items-center justify-between gap-4"
        >
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
              <Trophy className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-extrabold text-slate-900 group-hover:text-blue-600">
                Richest Companies, Billionaires & Sector Leaders
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Top global market caps, Forbes-style billionaires & #1 company in every sector
              </p>
            </div>
          </div>
          <ArrowUpRight className="w-5 h-5 text-slate-400 group-hover:text-blue-600 shrink-0" />
        </Link>

        <Link
          href="/ai"
          className="group bg-gradient-to-r from-indigo-600 to-blue-600 rounded-2xl p-4 sm:p-5 text-white hover:shadow-md transition-all flex items-center justify-between gap-4"
        >
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-white/15 flex items-center justify-center shrink-0">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-extrabold">
                FinPulse AI — Investment Q&A
              </h3>
              <p className="text-xs text-blue-100 mt-0.5">
                Ask about any global stock, crypto comparison, P/E, or portfolio strategy
              </p>
            </div>
          </div>
          <ArrowUpRight className="w-5 h-5 text-white/80 group-hover:translate-x-0.5 transition-transform shrink-0" />
        </Link>
      </section>

      <AdBanner variant="leaderboard" />

      {/* Stocks Section */}
      <section id="stocks" className="scroll-mt-20">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Global Stocks & Equities
              </h2>
              <p className="text-xs text-slate-500">
                Click any stock for full fundamentals, interactive chart &
                community comments
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1 bg-white border border-slate-200 p-1 rounded-xl overflow-x-auto max-w-full">
            {[
              { id: "ALL" as const, label: "All Global" },
              { id: "India" as const, label: "India" },
              { id: "US" as const, label: "US" },
              { id: "Europe" as const, label: "Europe" },
              { id: "Asia" as const, label: "Asia" },
            ].map((f) => (
              <button
                key={f.id}
                onClick={() => setStockFilter(f.id)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  stockFilter === f.id
                    ? "bg-slate-900 text-white"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
          {/* Mobile App Card List */}
          <div className="sm:hidden">
            {filteredStocks.map(renderMobileAssetCard)}
          </div>
          {/* Desktop Table */}
          <div className="hidden sm:block overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <th className="py-3 pl-4 pr-2">Company</th>
                  <th className="py-3 px-3 text-right">Price</th>
                  <th className="py-3 px-3 text-right">24h Change</th>
                  <th className="py-3 px-3 text-right hidden md:table-cell">
                    Market Cap
                  </th>
                  <th className="py-3 px-3 text-right hidden lg:table-cell">
                    P/E Ratio
                  </th>
                  <th className="py-3 px-3 text-right hidden sm:table-cell">
                    Trend
                  </th>
                  <th className="py-3 pl-2 pr-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>{filteredStocks.map(renderAssetRow)}</tbody>
            </table>
          </div>

          <AdBanner variant="sidebar" adIndex={3} />
        </div>
      </section>

      <AdBanner variant="inline" adIndex={4} />

      {/* Crypto Section */}
      <section id="crypto" className="scroll-mt-20">
        <div className="flex items-center gap-2.5 mb-4">
          <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <Bitcoin className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Cryptocurrency Markets
            </h2>
            <p className="text-xs text-slate-500">
              Live prices, market cap, volume & community sentiment
            </p>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
          {/* Mobile App Card List */}
          <div className="sm:hidden">
            {crypto.map(renderMobileAssetCard)}
          </div>
          {/* Desktop Table */}
          <div className="hidden sm:block overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <th className="py-3 pl-4 pr-2">Asset</th>
                  <th className="py-3 px-3 text-right">Price (USD)</th>
                  <th className="py-3 px-3 text-right">24h Change</th>
                  <th className="py-3 px-3 text-right hidden md:table-cell">
                    Market Cap
                  </th>
                  <th className="py-3 px-3 text-right hidden lg:table-cell">
                    24h Volume
                  </th>
                  <th className="py-3 px-3 text-right hidden sm:table-cell">
                    7d Trend
                  </th>
                  <th className="py-3 pl-2 pr-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>{crypto.map(renderAssetRow)}</tbody>
            </table>
          </div>

          <AdBanner variant="sidebar" adIndex={3} />
        </div>
      </section>

      <AdBanner variant="inline" />

      {/* Aggregated News Section */}
      <NewsSection />
    </div>
  );
}

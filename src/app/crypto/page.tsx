"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Bitcoin,
  MessageSquare,
  Star,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { Sparkline } from "@/components/Sparkline";
import { AdBanner } from "@/components/AdBanner";

export default function CryptoPage() {
  const { crypto, user, toggleWatchlist, getCommentsForAsset, formatPrice } =
    useApp();
  const [sortBy, setSortBy] = useState<"default" | "gainers" | "losers">(
    "default"
  );

  const sorted = useMemo(() => {
    const list = [...crypto];
    if (sortBy === "gainers") {
      list.sort((a, b) => b.changePercent - a.changePercent);
    } else if (sortBy === "losers") {
      list.sort((a, b) => a.changePercent - b.changePercent);
    }
    return list;
  }, [crypto, sortBy]);

  return (
    <div className="max-w-7xl mx-auto px-3.5 sm:px-6 py-4 sm:py-6 space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <Bitcoin className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg sm:text-xl font-extrabold text-slate-900">
              Global Cryptocurrency Markets
            </h1>
            <p className="text-xs text-slate-500">
              Live prices in your selected currency, 24h volume, market cap & supply
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1 bg-white border border-slate-200 p-1 rounded-xl">
          {[
            { id: "default" as const, label: "Market Cap" },
            { id: "gainers" as const, label: "Gainers" },
            { id: "losers" as const, label: "Losers" },
          ].map((s) => (
            <button
              key={s.id}
              onClick={() => setSortBy(s.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                sortBy === s.id
                  ? "bg-slate-900 text-white"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {/* Top 2 Spotlight Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
        {crypto.slice(0, 2).map((c) => {
          const pos = c.changePercent >= 0;
          return (
            <Link
              key={c.id}
              href={`/asset/${c.id}`}
              className="bg-white rounded-2xl border border-slate-200 p-4 hover:border-blue-300 transition-all flex items-center justify-between gap-3 shadow-xs"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className="w-11 h-11 rounded-2xl text-white text-sm font-bold flex items-center justify-center shrink-0"
                  style={{ backgroundColor: c.logoColor }}
                >
                  {c.symbol}
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-slate-900 truncate">
                    {c.name}
                  </p>
                  <p className="text-xs text-slate-500">
                    MCap {c.marketCap || "—"} • Vol {c.volume24h || "—"}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <Sparkline
                  data={c.sparkline}
                  positive={pos}
                  width={68}
                  height={28}
                />
                <div className="text-right">
                  <p className="text-base font-bold font-mono text-slate-900">
                    {formatPrice(c.price, c.currency)}
                  </p>
                  <p
                    className={`text-xs font-semibold ${
                      pos ? "text-emerald-600" : "text-red-600"
                    }`}
                  >
                    {pos ? "+" : ""}
                    {c.changePercent.toFixed(2)}%
                  </p>
                </div>
              </div>
            </Link>
          );
        })}
      </div>

      <AdBanner variant="inline" />

      {/* Crypto List */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        {/* Mobile Cards */}
        <div className="md:hidden divide-y divide-slate-100">
          {sorted.map((asset) => {
            const pos = asset.changePercent >= 0;
            const inWatchlist = user?.watchlist.includes(asset.id);
            const commentCount = getCommentsForAsset(asset.id).length;

            return (
              <div
                key={asset.id}
                className="p-3.5 flex items-center justify-between gap-2.5"
              >
                <Link
                  href={`/asset/${asset.id}`}
                  className="flex items-center gap-2.5 min-w-0 flex-1"
                >
                  <div
                    className="w-9 h-9 rounded-xl text-white text-xs font-bold flex items-center justify-center shrink-0"
                    style={{ backgroundColor: asset.logoColor }}
                  >
                    {asset.symbol.slice(0, 3)}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-sm font-bold text-slate-900 truncate">
                        {asset.symbol}
                      </span>
                      {asset.rank && (
                        <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-slate-100 text-slate-500">
                          #{asset.rank}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 truncate">
                      {asset.name}
                    </p>
                  </div>
                </Link>

                <Sparkline
                  data={asset.sparkline}
                  positive={pos}
                  width={52}
                  height={22}
                />

                <div className="text-right shrink-0">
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
                    {commentCount}
                  </Link>
                </div>
              </div>
            );
          })}
        </div>

        {/* Desktop Table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 text-[11px] font-semibold uppercase tracking-wider text-slate-400 bg-slate-50/70">
                <th className="py-3 px-4">#</th>
                <th className="py-3 px-4">Token</th>
                <th className="py-3 px-4">Price</th>
                <th className="py-3 px-4">24h Change</th>
                <th className="py-3 px-4">7D Trend</th>
                <th className="py-3 px-4">Market Cap</th>
                <th className="py-3 px-4">24h Volume</th>
                <th className="py-3 px-4">Supply</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {sorted.map((asset, idx) => {
                const pos = asset.changePercent >= 0;
                const inWatchlist = user?.watchlist.includes(asset.id);
                const commentCount = getCommentsForAsset(asset.id).length;

                return (
                  <tr
                    key={asset.id}
                    className="border-b border-slate-100 last:border-0 hover:bg-slate-50/80 transition-colors"
                  >
                    <td className="py-3 px-4 text-xs font-bold text-slate-400">
                      {asset.rank ?? idx + 1}
                    </td>
                    <td className="py-3 px-4">
                      <Link
                        href={`/asset/${asset.id}`}
                        className="flex items-center gap-3 group"
                      >
                        <div
                          className="w-9 h-9 rounded-xl text-white text-xs font-bold flex items-center justify-center shrink-0"
                          style={{ backgroundColor: asset.logoColor }}
                        >
                          {asset.symbol.slice(0, 3)}
                        </div>
                        <div>
                          <span className="text-sm font-bold text-slate-900 group-hover:text-blue-600">
                            {asset.symbol}
                          </span>
                          <p className="text-xs text-slate-500">{asset.name}</p>
                        </div>
                      </Link>
                    </td>
                    <td className="py-3 px-4 font-mono text-sm font-bold text-slate-900">
                      {formatPrice(asset.price, asset.currency)}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full ${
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
                    <td className="py-3 px-4">
                      <Sparkline
                        data={asset.sparkline}
                        positive={pos}
                        width={76}
                        height={26}
                      />
                    </td>
                    <td className="py-3 px-4 text-xs font-semibold text-slate-600">
                      {asset.marketCap || "—"}
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-500">
                      {asset.volume24h || "—"}
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-500">
                      {asset.circulatingSupply || "—"}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <Link
                          href={`/asset/${asset.id}#comments`}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs text-slate-500 hover:bg-slate-100"
                        >
                          <MessageSquare className="w-3.5 h-3.5" />
                          <span>{commentCount}</span>
                        </Link>
                        <button
                          onClick={() => toggleWatchlist(asset.id)}
                          aria-label="Toggle watchlist"
                          className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                            inWatchlist
                              ? "text-amber-500 bg-amber-50"
                              : "text-slate-400 hover:text-slate-600 hover:bg-slate-100"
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
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

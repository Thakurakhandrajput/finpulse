"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  MessageSquare,
  Star,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { formatCurrency } from "@/lib/market-data";
import { Sparkline } from "@/components/Sparkline";

export default function StocksPage() {
  const { indices, stocks, user, toggleWatchlist, getCommentsForAsset } =
    useApp();
  const [region, setRegion] = useState<"ALL" | "IN" | "US">("ALL");
  const [sortBy, setSortBy] = useState<"default" | "gainers" | "losers">(
    "default"
  );

  const filtered = useMemo(() => {
    let list = [...stocks];
    if (region === "IN") list = list.filter((s) => s.currency === "INR");
    if (region === "US") list = list.filter((s) => s.currency === "USD");
    if (sortBy === "gainers") {
      list.sort((a, b) => b.changePercent - a.changePercent);
    } else if (sortBy === "losers") {
      list.sort((a, b) => a.changePercent - b.changePercent);
    }
    return list;
  }, [stocks, region, sortBy]);

  return (
    <div className="max-w-7xl mx-auto px-3.5 sm:px-6 py-4 sm:py-6 space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <TrendingUp className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg sm:text-xl font-extrabold text-slate-900">
              Stocks & Indices
            </h1>
            <p className="text-xs text-slate-500">
              Indian (NSE/BSE) & US Equities with live quotes
            </p>
          </div>
        </div>
      </div>

      {/* Indices Horizontal Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
        {indices.map((idx) => {
          const pos = idx.changePercent >= 0;
          return (
            <Link
              key={idx.id}
              href={`/asset/${idx.id}`}
              className="bg-white rounded-2xl border border-slate-200 p-3 sm:p-4 hover:border-blue-300 transition-all flex items-center justify-between gap-1.5"
            >
              <div className="min-w-0">
                <span className="text-[11px] font-bold text-slate-500 uppercase">
                  {idx.symbol}
                </span>
                <p className="text-sm sm:text-base font-bold text-slate-900 font-mono truncate">
                  {formatCurrency(idx.price, idx.currency)}
                </p>
                <p
                  className={`text-[11px] font-semibold ${
                    pos ? "text-emerald-600" : "text-red-600"
                  }`}
                >
                  {pos ? "+" : ""}
                  {idx.changePercent.toFixed(2)}%
                </p>
              </div>
              <Sparkline
                data={idx.sparkline}
                positive={pos}
                width={48}
                height={22}
              />
            </Link>
          );
        })}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1 bg-white border border-slate-200 p-1 rounded-xl">
          {[
            { id: "ALL" as const, label: "All" },
            { id: "IN" as const, label: "India (NSE)" },
            { id: "US" as const, label: "US Markets" },
          ].map((f) => (
            <button
              key={f.id}
              onClick={() => setRegion(f.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                region === f.id
                  ? "bg-slate-900 text-white"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1 bg-white border border-slate-200 p-1 rounded-xl">
          {[
            { id: "default" as const, label: "Featured" },
            { id: "gainers" as const, label: "Gainers" },
            { id: "losers" as const, label: "Losers" },
          ].map((s) => (
            <button
              key={s.id}
              onClick={() => setSortBy(s.id)}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                sortBy === s.id
                  ? "bg-blue-600 text-white"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {/* Mobile Cards + Desktop Table */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
        <div className="sm:hidden">
          {filtered.map((asset) => {
            const pos = asset.changePercent >= 0;
            const inWatchlist = user?.watchlist.includes(asset.id);
            const commentCount = getCommentsForAsset(asset.id).length;
            return (
              <div
                key={asset.id}
                className="p-3.5 border-b border-slate-100 last:border-0 flex items-center justify-between gap-2.5"
              >
                <Link
                  href={`/asset/${asset.id}`}
                  className="flex items-center gap-2.5 min-w-0 flex-1"
                >
                  <div
                    className="w-9 h-9 rounded-xl text-white text-xs font-bold flex items-center justify-center shrink-0"
                    style={{ backgroundColor: asset.logoColor }}
                  >
                    {asset.symbol.replace(".NS", "").slice(0, 3)}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-sm font-bold text-slate-900 truncate">
                        {asset.symbol}
                      </span>
                      <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-slate-100 text-slate-500">
                        {asset.exchange}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 truncate">
                      {asset.name}
                    </p>
                  </div>
                </Link>

                <Sparkline
                  data={asset.sparkline}
                  positive={pos}
                  width={50}
                  height={24}
                />

                <Link
                  href={`/asset/${asset.id}`}
                  className="text-right shrink-0"
                >
                  <p className="text-sm font-bold font-mono text-slate-900">
                    {formatCurrency(asset.price, asset.currency)}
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

                <div className="flex flex-col items-center gap-1 shrink-0">
                  <button
                    onClick={() => toggleWatchlist(asset.id)}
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
          })}
        </div>

        <div className="hidden sm:block overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <th className="py-3 pl-4 pr-2">Company</th>
                <th className="py-3 px-3 text-right">Price</th>
                <th className="py-3 px-3 text-right">24h Change</th>
                <th className="py-3 px-3 text-right">Market Cap</th>
                <th className="py-3 px-3 text-right">P/E Ratio</th>
                <th className="py-3 px-3 text-right">Trend</th>
                <th className="py-3 pl-2 pr-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((asset) => {
                const pos = asset.changePercent >= 0;
                const inWatchlist = user?.watchlist.includes(asset.id);
                const commentCount = getCommentsForAsset(asset.id).length;
                return (
                  <tr
                    key={asset.id}
                    className="hover:bg-slate-50/80 border-b border-slate-100 last:border-0"
                  >
                    <td className="py-3.5 pl-4 pr-2">
                      <Link
                        href={`/asset/${asset.id}`}
                        className="flex items-center gap-3"
                      >
                        <div
                          className="w-9 h-9 rounded-xl text-white text-xs font-bold flex items-center justify-center shrink-0"
                          style={{ backgroundColor: asset.logoColor }}
                        >
                          {asset.symbol.replace(".NS", "").slice(0, 3)}
                        </div>
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="text-sm font-bold text-slate-900">
                              {asset.symbol}
                            </span>
                            <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-slate-100 text-slate-500">
                              {asset.exchange}
                            </span>
                          </div>
                          <p className="text-xs text-slate-500">{asset.name}</p>
                        </div>
                      </Link>
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono text-sm font-semibold">
                      {formatCurrency(asset.price, asset.currency)}
                    </td>
                    <td className="py-3.5 px-3 text-right">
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
                    <td className="py-3.5 px-3 text-right text-xs text-slate-600">
                      {asset.marketCap || "—"}
                    </td>
                    <td className="py-3.5 px-3 text-right text-xs text-slate-600">
                      {asset.peRatio ?? "—"}
                    </td>
                    <td className="py-3.5 px-3">
                      <div className="flex justify-end">
                        <Sparkline data={asset.sparkline} positive={pos} />
                      </div>
                    </td>
                    <td className="py-3.5 pl-2 pr-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <Link
                          href={`/asset/${asset.id}#comments`}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs text-slate-500 hover:text-blue-600"
                        >
                          <MessageSquare className="w-3.5 h-3.5" />
                          <span>{commentCount}</span>
                        </Link>
                        <button
                          onClick={() => toggleWatchlist(asset.id)}
                          className={`p-1.5 rounded-lg cursor-pointer ${
                            inWatchlist
                              ? "text-amber-500 bg-amber-50"
                              : "text-slate-400 hover:text-amber-500"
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

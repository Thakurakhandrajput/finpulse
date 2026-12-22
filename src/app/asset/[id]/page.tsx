"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  Award,
  Building2,
  CheckCircle2,
  ExternalLink,
  Globe,
  Info,
  Loader2,
  MessageSquare,
  Share2,
  Star,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { InteractiveChart } from "@/components/InteractiveChart";
import { CommentSection } from "@/components/CommentSection";
import { AdBanner } from "@/components/AdBanner";
import { Asset } from "@/types/market";

export default function AssetDetailPage() {
  const params = useParams<{ id: string }>();
  const { allAssets, news, user, toggleWatchlist, formatPrice } = useApp();
  const decodedId = decodeURIComponent(params.id || "");

  const localAsset = useMemo(
    () => allAssets.find((a) => a.id === decodedId),
    [allAssets, decodedId]
  );

  const [dynamicAsset, setDynamicAsset] = useState<Asset | null>(null);
  const [loadingDynamic, setLoadingDynamic] = useState(false);

  useEffect(() => {
    if (localAsset || !decodedId) {
      setDynamicAsset(null);
      return;
    }
    let cancelled = false;
    setLoadingDynamic(true);
    fetch(`/api/asset?id=${encodeURIComponent(decodedId)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!cancelled) {
          setDynamicAsset(d?.asset ?? null);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoadingDynamic(false);
      });
    return () => {
      cancelled = true;
    };
  }, [localAsset, decodedId]);

  const asset = localAsset ?? dynamicAsset;

  const relatedNews = useMemo(() => {
    if (!asset) return news.slice(0, 4);
    const sym = asset.symbol.replace(".NS", "").toLowerCase();
    const nameWord = asset.name.split(" ")[0].toLowerCase();
    const matched = news.filter(
      (n) =>
        n.title.toLowerCase().includes(sym) ||
        n.title.toLowerCase().includes(nameWord) ||
        (asset.type === "crypto" && n.category === "Crypto")
    );
    return (matched.length > 0 ? matched : news).slice(0, 4);
  }, [asset, news]);

  if (loadingDynamic) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600 mx-auto mb-3" />
        <p className="text-sm text-slate-500">
          Fetching live market quote & fundamentals...
        </p>
      </div>
    );
  }

  if (!asset) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <h1 className="text-xl font-bold text-slate-900 mb-2">
          Asset not found
        </h1>
        <p className="text-sm text-slate-500 mb-6">
          The stock or cryptocurrency you requested could not be found.
        </p>
        <Link
          href="/"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 text-white text-sm font-semibold"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Markets
        </Link>
      </div>
    );
  }

  const inWatchlist = user?.watchlist.includes(asset.id);

  const dayPct =
    asset.dayHigh > asset.dayLow
      ? Math.min(
          100,
          Math.max(
            0,
            ((asset.price - asset.dayLow) / (asset.dayHigh - asset.dayLow)) * 100
          )
        )
      : 50;

  const w52Pct =
    asset.high52w > asset.low52w
      ? Math.min(
          100,
          Math.max(
            0,
            ((asset.price - asset.low52w) / (asset.high52w - asset.low52w)) *
              100
          )
        )
      : 50;

  const stats = [
    { label: "Day High", value: formatPrice(asset.dayHigh, asset.currency) },
    { label: "Day Low", value: formatPrice(asset.dayLow, asset.currency) },
    { label: "52W High", value: formatPrice(asset.high52w, asset.currency) },
    { label: "52W Low", value: formatPrice(asset.low52w, asset.currency) },
    ...(asset.marketCap
      ? [{ label: "Market Cap", value: asset.marketCap }]
      : []),
    ...(asset.volume24h
      ? [{ label: "24h Volume", value: asset.volume24h }]
      : []),
    ...(asset.peRatio !== undefined
      ? [{ label: "P/E Ratio", value: String(asset.peRatio) }]
      : []),
    ...(asset.eps ? [{ label: "EPS (TTM)", value: asset.eps }] : []),
    ...(asset.beta !== undefined
      ? [{ label: "Beta (5Y)", value: String(asset.beta) }]
      : []),
    ...(asset.dividendYield
      ? [{ label: "Dividend Yield", value: asset.dividendYield }]
      : []),
    ...(asset.revenue ? [{ label: "Revenue (TTM)", value: asset.revenue }] : []),
    ...(asset.profitMargin
      ? [{ label: "Profit Margin", value: asset.profitMargin }]
      : []),
    ...(asset.roe ? [{ label: "Return on Equity", value: asset.roe }] : []),
    ...(asset.circulatingSupply
      ? [{ label: "Circulating Supply", value: asset.circulatingSupply }]
      : []),
    ...(asset.maxSupply
      ? [{ label: "Max Supply", value: asset.maxSupply }]
      : []),
    ...(asset.ath !== undefined
      ? [{ label: "All-Time High", value: formatPrice(asset.ath, asset.currency) }]
      : []),
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
      {/* Breadcrumb */}
      <div className="flex items-center justify-between gap-2">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 py-1"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Markets</span>
        </Link>

        <div className="flex items-center gap-2">
          <a
            href="#comments"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-white border border-slate-200 text-slate-700 hover:bg-slate-50"
          >
            <MessageSquare className="w-3.5 h-3.5 text-indigo-600" />
            <span>Comments</span>
          </a>

          <button
            onClick={() => {
              if (typeof navigator !== "undefined" && navigator.share) {
                navigator.share({
                  title: `${asset.name} (${asset.symbol}) — FinPulse`,
                  url: window.location.href,
                });
              }
            }}
            aria-label="Share"
            className="sm:hidden p-2 rounded-xl bg-white border border-slate-200 text-slate-700 cursor-pointer"
          >
            <Share2 className="w-4 h-4" />
          </button>

          <button
            onClick={() => toggleWatchlist(asset.id)}
            className={`inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
              inWatchlist
                ? "bg-amber-50 border-amber-200 text-amber-700"
                : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50"
            }`}
          >
            <Star
              className="w-4 h-4"
              fill={inWatchlist ? "currentColor" : "none"}
            />
            <span className="hidden sm:inline">
              {inWatchlist ? "In Watchlist" : "Add to Watchlist"}
            </span>
            <span className="sm:hidden">
              {inWatchlist ? "Saved" : "Watch"}
            </span>
          </button>
        </div>
      </div>

      {/* Asset Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div
            className="w-12 h-12 rounded-2xl text-white text-base font-bold flex items-center justify-center shadow-xs"
            style={{ backgroundColor: asset.logoColor }}
          >
            {asset.symbol.replace(".NS", "").slice(0, 3)}
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-extrabold text-slate-900">
                {asset.name}
              </h1>
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-slate-200 text-slate-700">
                {asset.symbol}
              </span>
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 uppercase">
                {asset.exchange || asset.type}
              </span>
              {asset.analystRating && (
                <span className="inline-flex items-center gap-1 text-xs font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                  <Award className="w-3 h-3" /> {asset.analystRating}
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500 mt-0.5 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1">
                <Building2 className="w-3.5 h-3.5" />
                {asset.sector}
              </span>
              {asset.country && (
                <span className="inline-flex items-center gap-1">
                  <Globe className="w-3.5 h-3.5" />
                  {asset.country}
                </span>
              )}
            </p>
          </div>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <InteractiveChart asset={asset} />

          {/* Trading Range Bars */}
          <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-xs grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <div className="flex items-center justify-between text-xs font-semibold text-slate-600 mb-2">
                <span>Day&apos;s Range</span>
                <span className="font-mono text-slate-900">
                  {formatPrice(asset.dayLow, asset.currency)} –{" "}
                  {formatPrice(asset.dayHigh, asset.currency)}
                </span>
              </div>
              <div className="h-2 rounded-full bg-slate-100 relative overflow-hidden">
                <div
                  className="h-full rounded-full bg-blue-600"
                  style={{ width: `${dayPct}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-xs font-semibold text-slate-600 mb-2">
                <span>52-Week Range</span>
                <span className="font-mono text-slate-900">
                  {formatPrice(asset.low52w, asset.currency)} –{" "}
                  {formatPrice(asset.high52w, asset.currency)}
                </span>
              </div>
              <div className="h-2 rounded-full bg-slate-100 relative overflow-hidden">
                <div
                  className="h-full rounded-full bg-emerald-600"
                  style={{ width: `${w52Pct}%` }}
                />
              </div>
            </div>
          </div>

          {/* Key Stats & Fundamentals */}
          <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 shadow-xs">
            <h2 className="text-base font-bold text-slate-900 mb-4">
              Key Statistics, Valuation & Fundamentals
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3.5">
              {stats.map((st) => (
                <div
                  key={st.label}
                  className="p-3 rounded-xl bg-slate-50 border border-slate-100"
                >
                  <p className="text-[11px] font-medium text-slate-500">
                    {st.label}
                  </p>
                  <p className="text-sm font-bold text-slate-900 mt-0.5 font-mono truncate">
                    {st.value}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Community Comments */}
          <div id="comments" className="scroll-mt-20">
            <CommentSection assetId={asset.id} assetSymbol={asset.symbol} />
          </div>
        </div>

        {/* Right Column: Profile, Highlights, Ad, Related News */}
        <div className="space-y-5">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
            <div>
              <div className="flex items-center gap-2 mb-2.5">
                <Info className="w-4 h-4 text-blue-600" />
                <h2 className="text-sm font-bold text-slate-900">
                  About {asset.symbol}
                </h2>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                {asset.description}
              </p>
            </div>

            {(asset.ceo || asset.headquarters || asset.founded) && (
              <div className="pt-3 border-t border-slate-100 space-y-2 text-xs">
                {asset.ceo && (
                  <div className="flex justify-between">
                    <span className="text-slate-500">CEO / Leader</span>
                    <span className="font-semibold text-slate-900">
                      {asset.ceo}
                    </span>
                  </div>
                )}
                {asset.headquarters && (
                  <div className="flex justify-between">
                    <span className="text-slate-500">Headquarters</span>
                    <span className="font-semibold text-slate-900">
                      {asset.headquarters}
                    </span>
                  </div>
                )}
                {asset.founded && (
                  <div className="flex justify-between">
                    <span className="text-slate-500">Founded</span>
                    <span className="font-semibold text-slate-900">
                      {asset.founded}
                    </span>
                  </div>
                )}
              </div>
            )}

            {asset.keyHighlights && asset.keyHighlights.length > 0 && (
              <div className="pt-3 border-t border-slate-100">
                <h3 className="text-xs font-bold text-slate-900 mb-2">
                  Key Highlights
                </h3>
                <ul className="space-y-1.5">
                  {asset.keyHighlights.map((h) => (
                    <li
                      key={h}
                      className="flex items-start gap-2 text-xs text-slate-600"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <AdBanner variant="sidebar" />

          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
            <h2 className="text-sm font-bold text-slate-900 mb-3">
              Latest Related News
            </h2>
            <div className="space-y-3">
              {relatedNews.map((n) => (
                <a
                  key={n.id}
                  href={n.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block p-3 rounded-xl bg-slate-50 hover:bg-blue-50/60 border border-slate-100 transition-colors group"
                >
                  <p className="text-xs font-bold text-slate-900 group-hover:text-blue-600 line-clamp-2 leading-snug">
                    {n.title}
                  </p>
                  <div className="flex items-center justify-between mt-2 text-[11px] text-slate-500">
                    <span className="font-medium">{n.source}</span>
                    <ExternalLink className="w-3 h-3" />
                  </div>
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

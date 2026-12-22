"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Clock,
  ExternalLink,
  Globe2,
  Languages,
  Loader2,
  Newspaper,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { NewsItem } from "@/types/market";

const CATEGORIES: Array<"All" | NewsItem["category"]> = [
  "All",
  "Markets",
  "Stocks",
  "Crypto",
  "Economy",
  "Tech",
];

const NEWS_LOCATIONS = [
  { code: "IN", label: "🇮🇳 India" },
  { code: "US", label: "🇺🇸 United States" },
  { code: "GB", label: "🇬🇧 United Kingdom" },
  { code: "AE", label: "🇦🇪 UAE" },
  { code: "JP", label: "🇯🇵 Japan" },
  { code: "DE", label: "🇩🇪 Germany" },
  { code: "SG", label: "🇸🇬 Singapore" },
  { code: "AU", label: "🇦🇺 Australia" },
  { code: "FR", label: "🇫🇷 France" },
  { code: "ES", label: "🇪🇸 Spain" },
  { code: "GLOBAL", label: "🌐 Global" },
];

const NEWS_LANGUAGES = [
  { code: "en", label: "English" },
  { code: "hi", label: "हिन्दी (Hindi)" },
  { code: "ja", label: "日本語 (Japanese)" },
  { code: "de", label: "Deutsch (German)" },
  { code: "ar", label: "العربية (Arabic)" },
  { code: "fr", label: "Français (French)" },
  { code: "es", label: "Español (Spanish)" },
];

function timeAgo(iso: string, nowMs: number | null): string {
  if (!nowMs) {
    return new Date(iso).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });
  }
  const diffMs = nowMs - new Date(iso).getTime();
  const mins = Math.max(1, Math.floor(diffMs / 60000));
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

const CATEGORY_STYLE: Record<NewsItem["category"], string> = {
  Markets: "bg-blue-50 text-blue-700",
  Stocks: "bg-emerald-50 text-emerald-700",
  Crypto: "bg-amber-50 text-amber-700",
  Economy: "bg-purple-50 text-purple-700",
  Tech: "bg-indigo-50 text-indigo-700",
};

export function NewsSection() {
  const { news, newsCountry, newsLanguage, newsLoading, setNewsRegion } =
    useApp();
  const [activeCat, setActiveCat] = useState<"All" | NewsItem["category"]>(
    "All"
  );
  const [nowMs, setNowMs] = useState<number | null>(null);

  useEffect(() => {
    setNowMs(Date.now());
  }, []);

  const filtered = useMemo(() => {
    if (activeCat === "All") return news;
    return news.filter((n) => n.category === activeCat);
  }, [news, activeCat]);

  return (
    <section id="news" className="scroll-mt-20 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
            <Newspaper className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Location & Language Market News
            </h2>
            <p className="text-xs text-slate-500">
              Native regional headlines fetched directly by country & language (not translated)
            </p>
          </div>
        </div>

        {/* Location & Language Selectors */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex items-center">
            <Globe2 className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 pointer-events-none" />
            <select
              aria-label="News Location"
              value={newsCountry}
              onChange={(e) => setNewsRegion(e.target.value, newsLanguage)}
              className="pl-8 pr-3 py-1.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 focus:outline-none focus:border-blue-500 cursor-pointer"
            >
              {NEWS_LOCATIONS.map((loc) => (
                <option key={loc.code} value={loc.code}>
                  {loc.label}
                </option>
              ))}
            </select>
          </div>

          <div className="relative flex items-center">
            <Languages className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 pointer-events-none" />
            <select
              aria-label="News Language"
              value={newsLanguage}
              onChange={(e) => setNewsRegion(newsCountry, e.target.value)}
              className="pl-8 pr-3 py-1.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 focus:outline-none focus:border-blue-500 cursor-pointer"
            >
              {NEWS_LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.label}
                </option>
              ))}
            </select>
          </div>

          {newsLoading && (
            <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
          )}
        </div>
      </div>

      {/* Category Pills */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => setActiveCat(cat)}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              activeCat === cat
                ? "bg-slate-900 text-white"
                : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((item) => (
          <a
            key={item.id}
            href={item.url}
            target="_blank"
            rel="noopener noreferrer"
            className="group bg-white rounded-2xl border border-slate-200 p-4 hover:border-blue-300 hover:shadow-md transition-all flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-2.5">
                <span
                  className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${
                    CATEGORY_STYLE[item.category]
                  }`}
                >
                  {item.category}
                </span>
                <span className="flex items-center gap-1 text-[11px] text-slate-400">
                  <Clock className="w-3 h-3" />
                  {timeAgo(item.publishedAt, nowMs)}
                </span>
              </div>

              <h3 className="text-sm font-bold text-slate-900 group-hover:text-blue-600 transition-colors line-clamp-2 leading-snug mb-2">
                {item.title}
              </h3>

              <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                {item.summary}
              </p>
            </div>

            <div className="flex items-center justify-between pt-3 mt-3 border-t border-slate-100">
              <span className="text-xs font-semibold text-slate-700 truncate">
                {item.source}
              </span>
              <span className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 group-hover:translate-x-0.5 transition-transform">
                Read <ExternalLink className="w-3 h-3" />
              </span>
            </div>
          </a>
        ))}
      </div>
    </section>
  );
}

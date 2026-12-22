"use client";

import React, { useState } from "react";
import { ExternalLink, ShieldCheck, Sparkles, X, Zap } from "lucide-react";

interface AdBannerProps {
  variant?:
    | "top-strip"
    | "leaderboard"
    | "inline"
    | "sidebar"
    | "footer-banner";
  adIndex?: number;
  slotId?: string;
}

const SPONSOR_ADS = [
  {
    id: "ad-broker",
    tag: "Sponsored",
    title: "Trade Global Stocks & ETFs with 0% Commission",
    subtitle:
      "Access NSE, NASDAQ, NYSE, LSE & 50+ exchanges in one unified multi-currency account.",
    cta: "Open Free Account",
    badge: "Global Broker",
    gradient: "from-slate-900 via-blue-950 to-indigo-950",
    accent: "bg-blue-500 hover:bg-blue-400 text-white",
    href: "/stocks",
  },
  {
    id: "ad-crypto",
    tag: "Sponsored",
    title: "Secure Your Bitcoin & Altcoins with Cold Hardware Vault",
    subtitle:
      "Military-grade offline key storage for BTC, ETH, SOL, XRP & 5,000+ digital assets.",
    cta: "Explore Security",
    badge: "Crypto Vault",
    gradient: "from-amber-950 via-slate-900 to-zinc-900",
    accent: "bg-amber-400 hover:bg-amber-300 text-slate-950",
    href: "/crypto",
  },
  {
    id: "ad-ai",
    tag: "Sponsored",
    title: "FinPulse AI Research — Instant Equity & Crypto Briefs",
    subtitle:
      "Compare valuations, P/E ratios, sector leaders, and portfolio allocation ideas in seconds.",
    cta: "Ask FinPulse AI",
    badge: "AI Insights",
    gradient: "from-emerald-950 via-teal-950 to-slate-900",
    accent: "bg-emerald-400 hover:bg-emerald-300 text-slate-950",
    href: "/ai",
  },
  {
    id: "ad-wealth",
    tag: "Sponsored",
    title: "Track Net Worth & Tax Harvesting Automatically",
    subtitle:
      "Sync your demat, US brokerage, and crypto wallets in real time with smart alerts.",
    cta: "Start Free Trial",
    badge: "Portfolio Pro",
    gradient: "from-violet-950 via-slate-900 to-indigo-950",
    accent: "bg-violet-400 hover:bg-violet-300 text-slate-950",
    href: "/profile",
  },
  {
    id: "ad-sip",
    tag: "Sponsored",
    title: "Start Automated Global Index SIPs from ₹500 / $10",
    subtitle:
      "Invest in NIFTY 50, S&P 500, and NASDAQ 100 with instant currency conversion.",
    cta: "Explore Indices",
    badge: "Index Investing",
    gradient: "from-sky-950 via-slate-900 to-blue-950",
    accent: "bg-sky-400 hover:bg-sky-300 text-slate-950",
    href: "/rankings",
  },
];

export function AdBanner({
  variant = "leaderboard",
  adIndex,
  slotId,
}: AdBannerProps) {
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) return null;

  const adsenseClient = process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID;
  if (adsenseClient && slotId) {
    return (
      <div className="my-2 rounded-2xl border border-slate-200 bg-white p-3 text-center">
        <span className="text-[10px] uppercase tracking-wider text-slate-400 block mb-1">
          Advertisement
        </span>
        <ins
          className="adsbygoogle block"
          data-ad-client={adsenseClient}
          data-ad-slot={slotId}
          data-ad-format="auto"
          data-full-width-responsive="true"
        />
      </div>
    );
  }

  const defaultIdx =
    variant === "inline"
      ? 1
      : variant === "sidebar"
      ? 2
      : variant === "footer-banner"
      ? 3
      : variant === "top-strip"
      ? 4
      : 0;
  const ad = SPONSOR_ADS[(adIndex ?? defaultIdx) % SPONSOR_ADS.length];

  if (variant === "top-strip") {
    return (
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-3.5 sm:px-6 py-2 flex items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 min-w-0">
            <span className="px-1.5 py-0.5 rounded bg-amber-400 text-slate-950 text-[10px] font-extrabold uppercase shrink-0">
              Ad
            </span>
            <p className="truncate text-slate-200 font-medium">
              <span className="font-bold text-white">{ad.title}</span> —{" "}
              <span className="hidden md:inline text-slate-300">
                {ad.subtitle}
              </span>
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <a
              href={ad.href}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/15 hover:bg-white/25 text-white font-semibold transition-colors"
            >
              {ad.cta} <ExternalLink className="w-3 h-3" />
            </a>
            <button
              onClick={() => setDismissed(true)}
              aria-label="Close top ad"
              className="text-slate-400 hover:text-white p-0.5 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (variant === "sidebar") {
    return (
      <div
        className={`relative rounded-2xl bg-gradient-to-br ${ad.gradient} text-white p-4 sm:p-5 shadow-sm border border-slate-800/60`}
      >
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-white/10 text-slate-200">
            <Sparkles className="w-2.5 h-2.5" /> {ad.tag} • {ad.badge}
          </span>
          <button
            onClick={() => setDismissed(true)}
            aria-label="Close ad"
            className="text-slate-400 hover:text-white p-0.5 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
        <h4 className="text-sm font-extrabold leading-snug mb-1.5">
          {ad.title}
        </h4>
        <p className="text-xs text-slate-300 leading-relaxed mb-3.5">
          {ad.subtitle}
        </p>
        <a
          href={ad.href}
          className={`inline-flex items-center justify-center gap-1.5 w-full py-2.5 px-3 rounded-xl text-xs font-bold transition-colors ${ad.accent}`}
        >
          {ad.cta} <ExternalLink className="w-3 h-3" />
        </a>
      </div>
    );
  }

  return (
    <div
      className={`relative rounded-2xl bg-gradient-to-r ${ad.gradient} text-white px-4 py-4 sm:px-6 sm:py-4.5 shadow-sm border border-slate-800/50 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3`}
    >
      <div className="min-w-0 pr-6 sm:pr-0">
        <div className="flex items-center gap-2 mb-1">
          <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-white/15 text-slate-100">
            <Zap className="w-2.5 h-2.5" /> {ad.tag}
          </span>
          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-300">
            <ShieldCheck className="w-3 h-3 text-emerald-400" /> {ad.badge}
          </span>
        </div>
        <p className="text-sm sm:text-base font-extrabold text-white leading-snug">
          {ad.title}
        </p>
        <p className="text-xs text-slate-300 mt-0.5 line-clamp-1">
          {ad.subtitle}
        </p>
      </div>

      <div className="flex items-center gap-2 shrink-0 w-full sm:w-auto sm:pr-5">
        <a
          href={ad.href}
          className={`inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold transition-colors w-full sm:w-auto ${ad.accent}`}
        >
          {ad.cta} <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>

      <button
        onClick={() => setDismissed(true)}
        aria-label="Dismiss advertisement"
        className="absolute top-2.5 right-2.5 text-slate-400 hover:text-white p-1 cursor-pointer"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}

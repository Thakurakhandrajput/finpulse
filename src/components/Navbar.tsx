"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  Bitcoin,
  Coins,
  Newspaper,
  RefreshCw,
  Search,
  Sparkles,
  TrendingUp,
  Trophy,
  User,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { SELECTABLE_CURRENCIES } from "@/lib/currency";
import { DisplayCurrency } from "@/types/market";

interface SearchHit {
  id: string;
  symbol: string;
  name: string;
  type: "stock" | "crypto" | "index";
  exchange?: string;
}

export function Navbar() {
  const pathname = usePathname();
  const {
    allAssets,
    user,
    setAuthModalOpen,
    refreshAll,
    isRefreshing,
    liveFeeds,
    displayCurrency,
    setDisplayCurrency,
    formatPrice,
  } = useApp();
  const [query, setQuery] = useState("");
  const [focused, setFocused] = useState(false);
  const [remoteResults, setRemoteResults] = useState<SearchHit[]>([]);

  useEffect(() => {
    const q = query.trim();
    if (q.length < 2) {
      setRemoteResults([]);
      return;
    }
    const timer = setTimeout(() => {
      fetch(`/api/search?q=${encodeURIComponent(q)}`)
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (Array.isArray(d?.results)) {
            setRemoteResults(d.results);
          }
        })
        .catch(() => {});
    }, 250);
    return () => clearTimeout(timer);
  }, [query]);

  const localResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return allAssets
      .filter(
        (a) =>
          a.symbol.toLowerCase().includes(q) ||
          a.name.toLowerCase().includes(q) ||
          a.sector.toLowerCase().includes(q)
      )
      .slice(0, 6);
  }, [query, allAssets]);

  const results = useMemo(() => {
    if (remoteResults.length === 0) {
      return localResults.map((a) => ({
        id: a.id,
        symbol: a.symbol,
        name: a.name,
        type: a.type,
        exchange: a.exchange,
        asset: a,
      }));
    }
    const byId = new Map(allAssets.map((a) => [a.id, a]));
    return remoteResults.slice(0, 8).map((r) => ({
      ...r,
      asset: byId.get(r.id),
    }));
  }, [remoteResults, localResults, allAssets]);

  const isLive = liveFeeds.crypto || liveFeeds.stocks || liveFeeds.news;

  const desktopLinks = [
    { href: "/", label: "Markets", icon: Activity },
    { href: "/stocks", label: "Stocks", icon: TrendingUp },
    { href: "/crypto", label: "Crypto", icon: Bitcoin },
    { href: "/rankings", label: "Rankings", icon: Trophy },
    { href: "/news", label: "News", icon: Newspaper },
    { href: "/ai", label: "AI Q&A", icon: Sparkles },
  ];

  const mobileLinks = [
    { href: "/", label: "Markets", icon: Activity },
    { href: "/stocks", label: "Stocks", icon: TrendingUp },
    { href: "/crypto", label: "Crypto", icon: Bitcoin },
    { href: "/rankings", label: "Rankings", icon: Trophy },
    { href: "/news", label: "News", icon: Newspaper },
    { href: "/ai", label: "AI", icon: Sparkles },
    { href: "/profile", label: "Profile", icon: User },
  ];

  return (
    <>
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-3.5 sm:px-6 h-16 flex items-center justify-between gap-2.5">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 shrink-0">
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white flex items-center justify-center shadow-xs">
              <TrendingUp className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div>
              <span className="text-base sm:text-lg font-extrabold tracking-tight text-slate-900">
                Fin<span className="text-blue-600">Pulse</span>
              </span>
              <span className="hidden xl:block text-[10px] font-medium text-slate-400 -mt-1">
                GLOBAL MARKETS • AI • NEWS
              </span>
            </div>
          </Link>

          {/* Search */}
          <div className="relative flex-1 max-w-xs sm:max-w-sm min-w-0">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={query}
              onFocus={() => setFocused(true)}
              onBlur={() => setTimeout(() => setFocused(false), 180)}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search any global stock, crypto..."
              className="w-full pl-9 pr-3 py-2 text-sm bg-slate-100 hover:bg-slate-200/70 focus:bg-white rounded-xl border border-transparent focus:border-blue-500 focus:outline-none transition-all"
            />
            {focused && results.length > 0 && (
              <div className="absolute left-0 right-0 mt-2 bg-white rounded-2xl border border-slate-200 shadow-xl overflow-hidden z-50 max-h-80 overflow-y-auto">
                {results.map((item) => {
                  const liveAsset = item.asset;
                  const pos = liveAsset ? liveAsset.changePercent >= 0 : true;
                  return (
                    <Link
                      key={item.id}
                      href={`/asset/${encodeURIComponent(item.id)}`}
                      onClick={() => setQuery("")}
                      className="flex items-center justify-between px-4 py-2.5 hover:bg-slate-50 transition-colors border-b border-slate-100 last:border-0"
                    >
                      <div className="min-w-0 pr-2">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-bold text-slate-900">
                            {item.symbol}
                          </span>
                          <span className="text-[10px] font-semibold uppercase px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">
                            {item.exchange || item.type}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 truncate">
                          {item.name}
                        </p>
                      </div>
                      {liveAsset ? (
                        <div className="text-right shrink-0">
                          <p className="text-sm font-semibold text-slate-900">
                            {formatPrice(liveAsset.price, liveAsset.currency)}
                          </p>
                          <p
                            className={`text-xs font-semibold ${
                              pos ? "text-emerald-600" : "text-red-600"
                            }`}
                          >
                            {pos ? "+" : ""}
                            {liveAsset.changePercent.toFixed(2)}%
                          </p>
                        </div>
                      ) : (
                        <span className="text-[11px] font-semibold text-blue-600 shrink-0">
                          View Live →
                        </span>
                      )}
                    </Link>
                  );
                })}
              </div>
            )}
          </div>

          {/* Desktop Nav + Currency + Actions */}
          <div className="flex items-center gap-1.5 sm:gap-2.5">
            <nav className="hidden lg:flex items-center gap-0.5">
              {desktopLinks.map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  className={`px-2.5 py-1.5 rounded-lg text-xs xl:text-sm font-semibold transition-colors whitespace-nowrap ${
                    pathname === l.href
                      ? "bg-blue-50 text-blue-700"
                      : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                  }`}
                >
                  {l.label}
                </Link>
              ))}
            </nav>

            {/* Multi-Currency Selector */}
            <div className="relative flex items-center">
              <Coins className="w-3.5 h-3.5 text-slate-500 absolute left-2 pointer-events-none hidden sm:block" />
              <select
                aria-label="Select display currency"
                value={displayCurrency}
                onChange={(e) =>
                  setDisplayCurrency(e.target.value as DisplayCurrency)
                }
                className="pl-2 sm:pl-7 pr-2 py-1.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 focus:outline-none focus:border-blue-500 cursor-pointer"
              >
                {SELECTABLE_CURRENCIES.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.flag} {c.code === "NATIVE" ? "Native" : c.code}
                  </option>
                ))}
              </select>
            </div>

            <button
              onClick={() => refreshAll()}
              title="Refresh live market & news feeds"
              className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-slate-200 text-xs font-medium text-slate-600 hover:bg-slate-50 cursor-pointer"
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  isLive ? "bg-emerald-500 animate-pulse" : "bg-amber-500"
                }`}
              />
              <RefreshCw
                className={`w-3.5 h-3.5 ${isRefreshing ? "animate-spin" : ""}`}
              />
            </button>

            {user ? (
              <Link
                href="/profile"
                className="hidden sm:flex items-center gap-2 pl-1.5 pr-3 py-1 rounded-full border border-slate-200 hover:bg-slate-50 transition-colors"
              >
                <div
                  className="w-7 h-7 rounded-full text-white text-xs font-bold flex items-center justify-center"
                  style={{ backgroundColor: user.avatarColor }}
                >
                  {user.name.charAt(0).toUpperCase()}
                </div>
                <span className="text-xs font-semibold text-slate-800 hidden xl:inline">
                  @{user.handle}
                </span>
              </Link>
            ) : (
              <button
                onClick={() => setAuthModalOpen(true)}
                className="px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition-colors cursor-pointer shrink-0"
              >
                Sign In
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Mobile App Bottom Navigation */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 flex items-center justify-around py-1.5 px-1 pb-[max(0.375rem,env(safe-area-inset-bottom))] shadow-[0_-4px_16px_rgba(15,23,42,0.06)]">
        {mobileLinks.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center gap-0.5 px-2 py-1.5 rounded-xl text-[10px] font-semibold transition-all active:scale-95 min-w-[46px] ${
                active
                  ? "text-blue-600 bg-blue-50/80"
                  : "text-slate-500 active:bg-slate-100"
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </>
  );
}

"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Building2,
  Crown,
  Layers,
  Search,
  Trophy,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { formatBillions, formatMoney } from "@/lib/currency";
import {
  RICHEST_BILLIONAIRES,
  RICHEST_COMPANIES,
  SECTOR_LEADERS,
} from "@/lib/rankings-data";
import { AdBanner } from "@/components/AdBanner";
import { Billionaire, RichestCompany, SectorLeader } from "@/types/market";

type TabId = "companies" | "billionaires" | "sectors";

export default function RankingsPage() {
  const { displayCurrency, fxRates } = useApp();
  const [tab, setTab] = useState<TabId>("companies");
  const [search, setSearch] = useState("");
  const [countryFilter, setCountryFilter] = useState("ALL");

  const [companies, setCompanies] =
    useState<RichestCompany[]>(RICHEST_COMPANIES);
  const [billionaires, setBillionaires] =
    useState<Billionaire[]>(RICHEST_BILLIONAIRES);
  const [sectors, setSectors] = useState<SectorLeader[]>(SECTOR_LEADERS);

  useEffect(() => {
    fetch("/api/rankings")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (Array.isArray(d?.companies)) setCompanies(d.companies);
        if (Array.isArray(d?.billionaires)) setBillionaires(d.billionaires);
        if (Array.isArray(d?.sectors)) setSectors(d.sectors);
      })
      .catch(() => {});
  }, []);

  const countries = useMemo(() => {
    const list =
      tab === "companies"
        ? companies.map((c) => c.country)
        : billionaires.map((b) => b.country);
    return ["ALL", ...Array.from(new Set(list))];
  }, [tab, companies, billionaires]);

  const filteredCompanies = useMemo(() => {
    const q = search.trim().toLowerCase();
    return companies.filter((c) => {
      if (countryFilter !== "ALL" && c.country !== countryFilter) return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.symbol.toLowerCase().includes(q) ||
        c.sector.toLowerCase().includes(q)
      );
    });
  }, [companies, search, countryFilter]);

  const filteredBillionaires = useMemo(() => {
    const q = search.trim().toLowerCase();
    return billionaires.filter((b) => {
      if (countryFilter !== "ALL" && b.country !== countryFilter) return false;
      if (!q) return true;
      return (
        b.name.toLowerCase().includes(q) ||
        b.source.toLowerCase().includes(q) ||
        b.industry.toLowerCase().includes(q)
      );
    });
  }, [billionaires, search, countryFilter]);

  const filteredSectors = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return sectors;
    return sectors.filter(
      (s) =>
        s.sector.toLowerCase().includes(q) ||
        s.themeTitle.toLowerCase().includes(q) ||
        s.topCompany.name.toLowerCase().includes(q) ||
        s.runnersUp.some((r) => r.name.toLowerCase().includes(q))
    );
  }, [sectors, search]);

  return (
    <div className="max-w-7xl mx-auto px-3.5 sm:px-6 py-5 sm:py-6 space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <Trophy className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg sm:text-xl font-extrabold text-slate-900">
              Global Wealth & Market Cap Rankings
            </h1>
            <p className="text-xs text-slate-500">
              Richest Companies • Real-Time Billionaires • Richest Company in Every Sector
            </p>
          </div>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center gap-1 bg-white border border-slate-200 p-1 rounded-xl overflow-x-auto max-w-full">
          {[
            {
              id: "companies" as const,
              label: "Richest Companies",
              icon: Building2,
            },
            {
              id: "billionaires" as const,
              label: "Billionaires",
              icon: Crown,
            },
            {
              id: "sectors" as const,
              label: "Sector Leaders",
              icon: Layers,
            },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                onClick={() => {
                  setTab(t.id);
                  setCountryFilter("ALL");
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors ${
                  tab === t.id
                    ? "bg-slate-900 text-white"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {t.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5 bg-white rounded-2xl border border-slate-200 p-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={
              tab === "companies"
                ? "Filter companies, ticker, sector..."
                : tab === "billionaires"
                ? "Filter billionaires, company, industry..."
                : "Filter sectors, themes, companies..."
            }
            className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 rounded-xl border border-slate-200 focus:border-blue-500 focus:bg-white focus:outline-none"
          />
        </div>

        {tab !== "sectors" && (
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {countries.map((c) => (
              <button
                key={c}
                onClick={() => setCountryFilter(c)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors ${
                  countryFilter === c
                    ? "bg-blue-600 text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        )}
      </div>

      <AdBanner variant="leaderboard" />

      {/* TAB 1: RICHEST COMPANIES */}
      {tab === "companies" && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900">
              Largest Companies by Market Capitalization
            </h2>
            <span className="text-xs text-slate-500">
              Showing {filteredCompanies.length} companies
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 text-[11px] font-semibold uppercase tracking-wider text-slate-400 bg-slate-50/70">
                  <th className="py-3 px-4">#</th>
                  <th className="py-3 px-4">Company</th>
                  <th className="py-3 px-4">Market Cap</th>
                  <th className="py-3 px-4">Price</th>
                  <th className="py-3 px-4">24h</th>
                  <th className="py-3 px-4 hidden md:table-cell">Sector</th>
                  <th className="py-3 px-4 hidden sm:table-cell">Country</th>
                </tr>
              </thead>
              <tbody>
                {filteredCompanies.map((c) => {
                  const pos = c.changePercent >= 0;
                  return (
                    <tr
                      key={c.symbol}
                      className="border-b border-slate-100 last:border-0 hover:bg-slate-50 transition-colors"
                    >
                      <td className="py-3 px-4 text-xs font-bold text-slate-500">
                        {c.rank}
                      </td>
                      <td className="py-3 px-4">
                        {c.assetId ? (
                          <Link
                            href={`/asset/${c.assetId}`}
                            className="flex items-center gap-2.5 group"
                          >
                            <div
                              className="w-8 h-8 rounded-xl text-white text-xs font-bold flex items-center justify-center shrink-0"
                              style={{ backgroundColor: c.logoColor }}
                            >
                              {c.symbol.replace(".NS", "").slice(0, 3)}
                            </div>
                            <div>
                              <p className="text-sm font-bold text-slate-900 group-hover:text-blue-600 flex items-center gap-1">
                                {c.name}
                                <ArrowUpRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity" />
                              </p>
                              <p className="text-xs text-slate-500">{c.symbol}</p>
                            </div>
                          </Link>
                        ) : (
                          <div className="flex items-center gap-2.5">
                            <div
                              className="w-8 h-8 rounded-xl text-white text-xs font-bold flex items-center justify-center shrink-0"
                              style={{ backgroundColor: c.logoColor }}
                            >
                              {c.symbol.slice(0, 3)}
                            </div>
                            <div>
                              <p className="text-sm font-bold text-slate-900">
                                {c.name}
                              </p>
                              <p className="text-xs text-slate-500">{c.symbol}</p>
                            </div>
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-4 text-sm font-bold font-mono text-slate-900">
                        {formatBillions(
                          c.marketCapBillions,
                          displayCurrency === "NATIVE" ? "USD" : displayCurrency,
                          fxRates
                        )}
                      </td>
                      <td className="py-3 px-4 text-sm font-mono text-slate-700">
                        {formatMoney(
                          c.priceUsd,
                          "USD",
                          displayCurrency === "NATIVE" ? "USD" : displayCurrency,
                          fxRates
                        )}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`inline-flex text-xs font-semibold px-2 py-0.5 rounded-full ${
                            pos
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-red-50 text-red-700"
                          }`}
                        >
                          {pos ? "+" : ""}
                          {c.changePercent.toFixed(2)}%
                        </span>
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-600 hidden md:table-cell">
                        {c.sector}
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-600 hidden sm:table-cell">
                        {c.countryCode} {c.country}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: BILLIONAIRES */}
      {tab === "billionaires" && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900">
              Real-Time Global Billionaires List
            </h2>
            <span className="text-xs text-slate-500">
              Showing {filteredBillionaires.length} individuals
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 text-[11px] font-semibold uppercase tracking-wider text-slate-400 bg-slate-50/70">
                  <th className="py-3 px-4">#</th>
                  <th className="py-3 px-4">Name</th>
                  <th className="py-3 px-4">Net Worth</th>
                  <th className="py-3 px-4">Daily Change</th>
                  <th className="py-3 px-4">Source of Wealth</th>
                  <th className="py-3 px-4 hidden md:table-cell">Industry</th>
                  <th className="py-3 px-4 hidden sm:table-cell">Country</th>
                </tr>
              </thead>
              <tbody>
                {filteredBillionaires.map((b) => {
                  const pos = b.changeBillions >= 0;
                  return (
                    <tr
                      key={b.name}
                      className="border-b border-slate-100 last:border-0 hover:bg-slate-50 transition-colors"
                    >
                      <td className="py-3 px-4 text-xs font-bold text-slate-500">
                        {b.rank}
                      </td>
                      <td className="py-3 px-4">
                        <p className="text-sm font-bold text-slate-900">
                          {b.name}
                        </p>
                        {b.age && (
                          <p className="text-[11px] text-slate-400">
                            Age {b.age}
                          </p>
                        )}
                      </td>
                      <td className="py-3 px-4 text-sm font-extrabold font-mono text-slate-900">
                        {formatBillions(
                          b.netWorthBillions,
                          displayCurrency === "NATIVE" ? "USD" : displayCurrency,
                          fxRates
                        )}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`inline-flex text-xs font-semibold px-2 py-0.5 rounded-full ${
                            pos
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-red-50 text-red-700"
                          }`}
                        >
                          {pos ? "+" : ""}
                          {formatBillions(
                            Math.abs(b.changeBillions),
                            displayCurrency === "NATIVE"
                              ? "USD"
                              : displayCurrency,
                            fxRates
                          )}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-xs font-semibold text-slate-700">
                        {b.companyAssetId ? (
                          <Link
                            href={`/asset/${b.companyAssetId}`}
                            className="text-blue-600 hover:underline inline-flex items-center gap-1"
                          >
                            {b.source} <ArrowUpRight className="w-3 h-3" />
                          </Link>
                        ) : (
                          b.source
                        )}
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-600 hidden md:table-cell">
                        {b.industry}
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-600 hidden sm:table-cell">
                        {b.countryCode} {b.country}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: SECTOR LEADERS (RICHER COMPANY IN EVERY SECTOR/INDUSTRY) */}
      {tab === "sectors" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredSectors.map((sec) => {
            const topPos = sec.topCompany.changePercent >= 0;
            return (
              <div
                key={sec.sector}
                className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-xs flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div className="flex items-center gap-2.5">
                      <span className="text-2xl">{sec.icon}</span>
                      <div>
                        <span className="text-[11px] font-bold uppercase tracking-wider text-blue-600">
                          {sec.themeTitle}
                        </span>
                        <h3 className="text-base font-extrabold text-slate-900">
                          {sec.sector}
                        </h3>
                      </div>
                    </div>
                  </div>
                  <p className="text-xs text-slate-500 leading-relaxed mb-4">
                    {sec.description}
                  </p>

                  {/* #1 Richest in Sector */}
                  <div className="rounded-xl bg-gradient-to-r from-amber-50 to-orange-50/70 border border-amber-200/70 p-3.5 mb-3">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-wider text-amber-700">
                        <Crown className="w-3 h-3" /> #1 Sector Leader
                      </span>
                      <span className="text-[11px] text-slate-500">
                        {sec.topCompany.country}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        {sec.topCompany.assetId ? (
                          <Link
                            href={`/asset/${sec.topCompany.assetId}`}
                            className="text-sm font-extrabold text-slate-900 hover:text-blue-600 inline-flex items-center gap-1"
                          >
                            {sec.topCompany.name} ({sec.topCompany.symbol})
                            <ArrowUpRight className="w-3.5 h-3.5" />
                          </Link>
                        ) : (
                          <p className="text-sm font-extrabold text-slate-900">
                            {sec.topCompany.name} ({sec.topCompany.symbol})
                          </p>
                        )}
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-extrabold font-mono text-slate-900">
                          {formatBillions(
                            sec.topCompany.marketCapBillions,
                            displayCurrency === "NATIVE"
                              ? "USD"
                              : displayCurrency,
                            fxRates
                          )}
                        </p>
                        <p
                          className={`text-[11px] font-semibold ${
                            topPos ? "text-emerald-600" : "text-red-600"
                          }`}
                        >
                          {topPos ? "+" : ""}
                          {sec.topCompany.changePercent.toFixed(2)}%
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Runners Up */}
                  <div className="space-y-1.5">
                    {sec.runnersUp.map((r, idx) => {
                      const pos = r.changePercent >= 0;
                      return (
                        <div
                          key={r.symbol}
                          className="flex items-center justify-between px-3 py-2 rounded-xl bg-slate-50 text-xs"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="font-bold text-slate-400">
                              #{idx + 2}
                            </span>
                            {r.assetId ? (
                              <Link
                                href={`/asset/${r.assetId}`}
                                className="font-bold text-slate-800 hover:text-blue-600 truncate"
                              >
                                {r.name}{" "}
                                <span className="text-slate-400 font-normal">
                                  ({r.symbol})
                                </span>
                              </Link>
                            ) : (
                              <span className="font-bold text-slate-800 truncate">
                                {r.name}{" "}
                                <span className="text-slate-400 font-normal">
                                  ({r.symbol})
                                </span>
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-2.5 shrink-0">
                            <span className="font-mono font-bold text-slate-900">
                              {formatBillions(
                                r.marketCapBillions,
                                displayCurrency === "NATIVE"
                                  ? "USD"
                                  : displayCurrency,
                                fxRates
                              )}
                            </span>
                            <span
                              className={`font-semibold ${
                                pos ? "text-emerald-600" : "text-red-600"
                              }`}
                            >
                              {pos ? "+" : ""}
                              {r.changePercent.toFixed(2)}%
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

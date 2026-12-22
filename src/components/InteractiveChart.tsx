"use client";

import React, { useEffect, useMemo, useState } from "react";
import { generateHistoricalSeries } from "@/lib/market-data";
import { useApp } from "@/context/AppContext";
import { Asset, PricePoint, Timeframe } from "@/types/market";

interface InteractiveChartProps {
  asset: Asset;
}

const TIMEFRAMES: Timeframe[] = ["1D", "1W", "1M", "1Y", "ALL"];

export function InteractiveChart({ asset }: InteractiveChartProps) {
  const { formatPrice } = useApp();
  const [timeframe, setTimeframe] = useState<Timeframe>("1D");
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const [liveSeries, setLiveSeries] = useState<PricePoint[] | null>(null);
  const [isLiveChart, setIsLiveChart] = useState(false);

  const fallbackSeries = useMemo(
    () => generateHistoricalSeries(asset, timeframe),
    [asset, timeframe]
  );

  useEffect(() => {
    let cancelled = false;
    setLiveSeries(null);
    setIsLiveChart(false);
    fetch(
      `/api/chart?id=${encodeURIComponent(asset.id)}&symbol=${encodeURIComponent(
        asset.symbol
      )}&type=${asset.type}&tf=${timeframe}`
    )
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (cancelled || !data) return;
        if (Array.isArray(data.points) && data.points.length > 2) {
          setLiveSeries(data.points);
          setIsLiveChart(Boolean(data.live));
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [asset.id, asset.symbol, asset.type, timeframe]);

  const series = liveSeries ?? fallbackSeries;

  const startPrice = series[0]?.price ?? asset.price;
  const endPrice = series[series.length - 1]?.price ?? asset.price;
  const activePoint = hoverIdx !== null ? series[hoverIdx] : null;
  const displayPrice = activePoint ? activePoint.price : endPrice;
  const periodChange = displayPrice - startPrice;
  const periodChangePct = startPrice ? (periodChange / startPrice) * 100 : 0;
  const isPositive = periodChange >= 0;

  const width = 760;
  const height = 280;
  const padX = 8;
  const padY = 18;

  const prices = series.map((p) => p.price);
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  const range = max - min || 1;

  const coords = series.map((pt, idx) => {
    const x = padX + (idx / Math.max(1, series.length - 1)) * (width - padX * 2);
    const y =
      height - padY - ((pt.price - min) / range) * (height - padY * 2);
    return { x, y, ...pt };
  });

  const linePath = coords
    .map((c, i) => `${i === 0 ? "M" : "L"} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`)
    .join(" ");

  const areaPath =
    coords.length > 0
      ? `${linePath} L ${coords[coords.length - 1].x.toFixed(1)} ${height} L ${coords[0].x.toFixed(1)} ${height} Z`
      : "";

  const strokeColor = isPositive ? "#16a34a" : "#dc2626";
  const gradientId = `chart-grad-${asset.id}`;

  const updateHoverFromClientX = (clientX: number, rect: DOMRect) => {
    const relX = ((clientX - rect.left) / rect.width) * width;
    let closest = 0;
    let bestDist = Infinity;
    coords.forEach((c, idx) => {
      const d = Math.abs(c.x - relX);
      if (d < bestDist) {
        bestDist = d;
        closest = idx;
      }
    });
    setHoverIdx(closest);
  };

  const handleMouseMove = (e: React.MouseEvent<SVGSVGElement>) => {
    updateHoverFromClientX(e.clientX, e.currentTarget.getBoundingClientRect());
  };

  const handleTouchMove = (e: React.TouchEvent<SVGSVGElement>) => {
    const touch = e.touches[0];
    if (!touch) return;
    updateHoverFromClientX(
      touch.clientX,
      e.currentTarget.getBoundingClientRect()
    );
  };

  const hovered = hoverIdx !== null ? coords[hoverIdx] : null;

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <div className="flex items-baseline gap-2.5">
            <span className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              {formatPrice(displayPrice, asset.currency)}
            </span>
            <span
              className={`text-sm font-semibold px-2 py-0.5 rounded-full ${
                isPositive
                  ? "bg-emerald-50 text-emerald-700"
                  : "bg-red-50 text-red-700"
              }`}
            >
              {isPositive ? "+" : ""}
              {periodChange.toFixed(displayPrice < 10 ? 4 : 2)} (
              {isPositive ? "+" : ""}
              {periodChangePct.toFixed(2)}%)
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            {activePoint ? activePoint.time : `${timeframe} performance`} •{" "}
            {asset.exchange || "Global"}
            {isLiveChart && " • Live Chart"}
          </p>
        </div>

        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
          {TIMEFRAMES.map((tf) => (
            <button
              key={tf}
              onClick={() => setTimeframe(tf)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                timeframe === tf
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {tf}
            </button>
          ))}
        </div>
      </div>

      <div className="relative w-full">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-52 sm:h-72 select-none touch-pan-y"
          onMouseMove={handleMouseMove}
          onMouseLeave={() => setHoverIdx(null)}
          onTouchStart={handleTouchMove}
          onTouchMove={handleTouchMove}
          onTouchEnd={() => setHoverIdx(null)}
        >
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={strokeColor} stopOpacity="0.22" />
              <stop offset="100%" stopColor={strokeColor} stopOpacity="0.0" />
            </linearGradient>
          </defs>

          {/* Subtle horizontal grid lines */}
          {[0.25, 0.5, 0.75].map((ratio) => {
            const y = padY + ratio * (height - padY * 2);
            return (
              <line
                key={ratio}
                x1={padX}
                y1={y}
                x2={width - padX}
                y2={y}
                stroke="#e2e8f0"
                strokeDasharray="4 4"
                strokeWidth="1"
              />
            );
          })}

          {areaPath && <path d={areaPath} fill={`url(#${gradientId})`} />}
          {linePath && (
            <path
              d={linePath}
              fill="none"
              stroke={strokeColor}
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}

          {hovered && (
            <>
              <line
                x1={hovered.x}
                y1={padY}
                x2={hovered.x}
                y2={height - padY}
                stroke="#94a3b8"
                strokeWidth="1"
                strokeDasharray="3 3"
              />
              <circle
                cx={hovered.x}
                cy={hovered.y}
                r="5"
                fill={strokeColor}
                stroke="#ffffff"
                strokeWidth="2"
              />
            </>
          )}
        </svg>

        <div className="flex justify-between text-[11px] text-slate-400 mt-1 px-1">
          <span>{series[0]?.time}</span>
          <span>{series[Math.floor(series.length / 2)]?.time}</span>
          <span>{series[series.length - 1]?.time}</span>
        </div>
      </div>
    </div>
  );
}

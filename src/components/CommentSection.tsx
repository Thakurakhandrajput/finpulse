"use client";

import React, { useState } from "react";
import {
  MessageSquare,
  Send,
  ThumbsUp,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { Sentiment } from "@/types/market";

interface CommentSectionProps {
  assetId: string;
  assetSymbol: string;
}

export function CommentSection({ assetId, assetSymbol }: CommentSectionProps) {
  const {
    user,
    setAuthModalOpen,
    getCommentsForAsset,
    addComment,
    toggleLikeComment,
  } = useApp();

  const [text, setText] = useState("");
  const [sentiment, setSentiment] = useState<Sentiment>("bullish");

  const assetComments = getCommentsForAsset(assetId);
  const bullishCount = assetComments.filter(
    (c) => c.sentiment === "bullish"
  ).length;
  const bearishCount = assetComments.filter(
    (c) => c.sentiment === "bearish"
  ).length;
  const totalTagged = bullishCount + bearishCount;
  const bullishPct = totalTagged
    ? Math.round((bullishCount / totalTagged) * 100)
    : 70;

  const handlePost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      setAuthModalOpen(true);
      return;
    }
    if (!text.trim()) return;
    addComment(assetId, text, sentiment);
    setText("");
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <MessageSquare className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900">
              {assetSymbol} Community Discussion
            </h3>
            <p className="text-xs text-slate-500">
              {assetComments.length} comments • Share your view & sentiment
            </p>
          </div>
        </div>

        {/* Sentiment Gauge */}
        <div className="flex items-center gap-2 text-xs">
          <span className="font-semibold text-emerald-600">
            {bullishPct}% Bullish
          </span>
          <div className="w-24 h-2 rounded-full bg-red-100 overflow-hidden">
            <div
              className="h-full bg-emerald-500 rounded-full transition-all"
              style={{ width: `${bullishPct}%` }}
            />
          </div>
          <span className="font-semibold text-red-600">
            {100 - bullishPct}% Bearish
          </span>
        </div>
      </div>

      {/* Composer */}
      <form onSubmit={handlePost} className="mb-6">
        <div className="flex items-center gap-2 mb-2.5">
          <span className="text-xs font-medium text-slate-500">Sentiment:</span>
          {(["bullish", "neutral", "bearish"] as Sentiment[]).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setSentiment(s)}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold capitalize transition-all cursor-pointer ${
                sentiment === s
                  ? s === "bullish"
                    ? "bg-emerald-600 text-white"
                    : s === "bearish"
                    ? "bg-red-600 text-white"
                    : "bg-slate-800 text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {s === "bullish" && <TrendingUp className="w-3 h-3" />}
              {s === "bearish" && <TrendingDown className="w-3 h-3" />}
              {s}
            </button>
          ))}
        </div>

        <div className="flex gap-2">
          <input
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={
              user
                ? `Share your analysis on ${assetSymbol}...`
                : `Sign in to comment on ${assetSymbol}...`
            }
            className="flex-1 min-w-0 px-3.5 py-2.5 text-base sm:text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
          />
          <button
            type="submit"
            className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
          >
            <Send className="w-4 h-4" />
            <span className="hidden sm:inline">Post</span>
          </button>
        </div>
      </form>

      {/* Comments List */}
      <div className="space-y-3">
        {assetComments.length === 0 ? (
          <p className="text-sm text-slate-400 text-center py-6">
            No comments yet on {assetSymbol}. Be the first to share your view!
          </p>
        ) : (
          assetComments.map((c) => {
            const liked = c.likedBy.includes(user?.id ?? "guest");
            return (
              <div
                key={c.id}
                className="p-3.5 rounded-xl bg-slate-50 border border-slate-100"
              >
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <div className="flex items-center gap-2">
                    <div
                      className="w-7 h-7 rounded-full text-white text-xs font-bold flex items-center justify-center shrink-0"
                      style={{ backgroundColor: c.avatarColor }}
                    >
                      {c.userName.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <span className="text-xs font-bold text-slate-900">
                        {c.userName}
                      </span>
                      <span className="text-xs text-slate-400 ml-1.5">
                        @{c.userHandle}
                      </span>
                    </div>
                  </div>

                  <span
                    className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                      c.sentiment === "bullish"
                        ? "bg-emerald-100 text-emerald-700"
                        : c.sentiment === "bearish"
                        ? "bg-red-100 text-red-700"
                        : "bg-slate-200 text-slate-700"
                    }`}
                  >
                    {c.sentiment}
                  </span>
                </div>

                <p className="text-sm text-slate-700 leading-relaxed pl-9">
                  {c.content}
                </p>

                <div className="flex items-center justify-between pl-9 mt-2">
                  <button
                    onClick={() => toggleLikeComment(c.id)}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
                      liked
                        ? "text-blue-600 bg-blue-50"
                        : "text-slate-500 hover:text-slate-700 hover:bg-slate-200/60"
                    }`}
                  >
                    <ThumbsUp className="w-3.5 h-3.5" />
                    <span>{c.likes}</span>
                  </button>
                  <span className="text-[11px] text-slate-400">
                    {new Date(c.createdAt).toLocaleString("en-IN", {
                      month: "short",
                      day: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

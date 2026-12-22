"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Bot,
  Loader2,
  Send,
  ShieldAlert,
  Sparkles,
  User,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { AdBanner } from "@/components/AdBanner";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  relatedIds?: string[];
}

const SUGGESTED_PROMPTS = [
  "Compare NVDA and AAPL fundamentals",
  "Who are the richest companies & billionaires right now?",
  "Which company is the richest in the AI & Energy sectors?",
  "How should a beginner build a diversified stock & crypto portfolio?",
  "Tell me about Bitcoin (BTC) & Ethereum (ETH) outlook",
  "RELIANCE vs TCS comparison",
];

export default function AiAdvisorPage() {
  const { allAssets, formatPrice } = useApp();
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      role: "assistant",
      content:
        "Hello! I'm **FinPulse AI**, your investment & market research assistant.\n\nAsk me anything about global stocks (India, US, Europe, Asia), cryptocurrencies, sector leaders, valuations (P/E, Market Cap), or portfolio strategy!",
      relatedIds: ["nvda", "reliance", "bitcoin"],
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const sendQuestion = async (qText?: string) => {
    const question = (qText ?? input).trim();
    if (!question || loading) return;

    const userMsg: Message = {
      id: `u-${Date.now()}`,
      role: "user",
      content: question,
    };
    setMessages((prev) => [...prev, userMsg]);
    if (!qText) setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question,
          history: messages.slice(-6).map((m) => ({
            role: m.role,
            content: m.content,
          })),
        }),
      });
      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: "assistant",
          content:
            data.answer ||
            "Sorry, I couldn't process that right now. Please try again.",
          relatedIds: Array.isArray(data.relatedIds) ? data.relatedIds : [],
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: "assistant",
          content: "Network error while contacting FinPulse AI. Please retry.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-3.5 sm:px-6 py-5 sm:py-6 space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-600 to-blue-600 text-white flex items-center justify-center shadow-xs">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg sm:text-xl font-extrabold text-slate-900">
              FinPulse AI — Investment Q&A
            </h1>
            <p className="text-xs text-slate-500">
              Ask about stocks, crypto, valuations, rankings & investing concepts
            </p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold px-3 py-1.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
          <ShieldAlert className="w-3.5 h-3.5" /> Educational Info • Not Financial Advice
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Chat Column */}
        <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200 shadow-xs flex flex-col h-[580px]">
          <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
            {messages.map((m) => {
              const isUser = m.role === "user";
              const relatedAssets = (m.relatedIds || [])
                .map((id) => allAssets.find((a) => a.id === id))
                .filter(Boolean);

              return (
                <div
                  key={m.id}
                  className={`flex gap-3 ${isUser ? "justify-end" : ""}`}
                >
                  {!isUser && (
                    <div className="w-8 h-8 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0 mt-0.5">
                      <Bot className="w-4 h-4" />
                    </div>
                  )}

                  <div
                    className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                      isUser
                        ? "bg-slate-900 text-white rounded-tr-sm"
                        : "bg-slate-50 border border-slate-200 text-slate-800 rounded-tl-sm"
                    }`}
                  >
                    {m.content}

                    {!isUser && relatedAssets.length > 0 && (
                      <div className="mt-3 pt-2.5 border-t border-slate-200/80 flex flex-wrap gap-2">
                        {relatedAssets.map((a) => {
                          if (!a) return null;
                          const pos = a.changePercent >= 0;
                          return (
                            <Link
                              key={a.id}
                              href={`/asset/${a.id}`}
                              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white border border-slate-200 hover:border-blue-400 text-xs transition-colors"
                            >
                              <span className="font-bold text-slate-900">
                                {a.symbol}
                              </span>
                              <span className="font-mono text-slate-600">
                                {formatPrice(a.price, a.currency)}
                              </span>
                              <span
                                className={`font-semibold ${
                                  pos ? "text-emerald-600" : "text-red-600"
                                }`}
                              >
                                {pos ? "+" : ""}
                                {a.changePercent.toFixed(2)}%
                              </span>
                              <ArrowUpRight className="w-3 h-3 text-slate-400" />
                            </Link>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {isUser && (
                    <div className="w-8 h-8 rounded-xl bg-slate-200 text-slate-700 flex items-center justify-center shrink-0 mt-0.5">
                      <User className="w-4 h-4" />
                    </div>
                  )}
                </div>
              );
            })}

            {loading && (
              <div className="flex items-center gap-2 text-xs text-slate-500 pl-11">
                <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
                Analyzing market data...
              </div>
            )}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendQuestion();
            }}
            className="p-3 border-t border-slate-200 flex items-center gap-2 bg-slate-50/60 rounded-b-2xl"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask an investment question (e.g. Compare NVDA and MSFT)..."
              className="flex-1 px-3.5 py-2.5 text-sm bg-white rounded-xl border border-slate-200 focus:border-blue-500 focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-sm font-semibold cursor-pointer transition-colors"
            >
              <Send className="w-4 h-4" />
              <span className="hidden sm:inline">Ask</span>
            </button>
          </form>
        </div>

        {/* Sidebar: Suggested Questions & Ad */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
            <h2 className="text-sm font-bold text-slate-900 mb-3">
              Popular Questions
            </h2>
            <div className="space-y-2">
              {SUGGESTED_PROMPTS.map((p) => (
                <button
                  key={p}
                  onClick={() => sendQuestion(p)}
                  className="w-full text-left px-3 py-2.5 rounded-xl bg-slate-50 hover:bg-blue-50 hover:text-blue-700 border border-slate-200/80 text-xs font-medium text-slate-700 transition-colors cursor-pointer"
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          <AdBanner variant="sidebar" />
        </div>
      </div>
    </div>
  );
}

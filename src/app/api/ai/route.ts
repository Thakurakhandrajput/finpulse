import { NextRequest, NextResponse } from "next/server";
import { ALL_ASSETS } from "@/lib/market-data";
import {
  RICHEST_BILLIONAIRES,
  RICHEST_COMPANIES,
  SECTOR_LEADERS,
} from "@/lib/rankings-data";

interface ChatMsg {
  role: "user" | "assistant";
  content: string;
}

function buildSmartFallbackAnswer(question: string): {
  answer: string;
  relatedIds: string[];
} {
  const q = question.toLowerCase();
  const relatedIds: string[] = [];

  // Match any mentioned assets
  const mentioned = ALL_ASSETS.filter(
    (a) =>
      q.includes(a.symbol.toLowerCase().replace(".ns", "")) ||
      q.includes(a.name.toLowerCase().split(" ")[0]) ||
      q.includes(a.id.toLowerCase())
  ).slice(0, 3);

  for (const m of mentioned) {
    relatedIds.push(m.id);
  }

  if (mentioned.length >= 2) {
    const lines = mentioned.map(
      (a) =>
        `• **${a.name} (${a.symbol})**: Price ${a.currency} ${a.price.toLocaleString()} (${
          a.changePercent >= 0 ? "+" : ""
        }${a.changePercent.toFixed(2)}%) | Market Cap: ${
          a.marketCap || "—"
        } | P/E: ${a.peRatio ?? "N/A"} | Sector: ${a.sector}`
    );
    return {
      answer: `Here is a side-by-side snapshot from FinPulse market data:\n\n${lines.join(
        "\n"
      )}\n\n**Key Takeaway:** Compare valuation (P/E), growth margins, and sector tailwinds before allocating capital. Diversification across sectors helps reduce single-stock volatility.\n\n*Disclaimer: For educational purposes only, not personalized financial advice.*`,
      relatedIds,
    };
  }

  if (mentioned.length === 1) {
    const a = mentioned[0];
    const highlights = a.keyHighlights?.length
      ? `\n\n**Key Highlights:**\n${a.keyHighlights
          .map((h) => `• ${h}`)
          .join("\n")}`
      : "";
    return {
      answer: `**${a.name} (${a.symbol})** — ${a.sector}\n\n• **Current Price:** ${a.currency} ${a.price.toLocaleString()} (${
        a.changePercent >= 0 ? "+" : ""
      }${a.changePercent.toFixed(2)}%)\n• **52-Week Range:** ${a.low52w} – ${
        a.high52w
      }\n• **Market Cap:** ${a.marketCap || "—"} | **P/E Ratio:** ${
        a.peRatio ?? "N/A"
      }${a.analystRating ? ` | **Analyst Consensus:** ${a.analystRating}` : ""}\n\n${
        a.description
      }${highlights}\n\n*Disclaimer: Educational market overview only, not financial advice.*`,
      relatedIds,
    };
  }

  if (
    q.includes("richest") ||
    q.includes("billionaire") ||
    q.includes("top compan") ||
    q.includes("market cap")
  ) {
    const topCo = RICHEST_COMPANIES.slice(0, 5)
      .map(
        (c) =>
          `${c.rank}. **${c.name} (${c.symbol})** — $${(
            c.marketCapBillions / 1000
          ).toFixed(2)}T (${c.sector})`
      )
      .join("\n");
    const topBil = RICHEST_BILLIONAIRES.slice(0, 3)
      .map(
        (b) =>
          `${b.rank}. **${b.name}** — $${b.netWorthBillions.toFixed(1)}B (${
            b.source
          })`
      )
      .join("\n");
    return {
      answer: `**Top Global Companies by Market Cap:**\n${topCo}\n\n**Top Real-Time Billionaires:**\n${topBil}\n\nYou can explore the full live leaderboards on the **Rankings** tab!`,
      relatedIds: ["aapl", "nvda", "msft"],
    };
  }

  if (q.includes("sector") || q.includes("industry") || q.includes("theme")) {
    const sec = SECTOR_LEADERS.slice(0, 5)
      .map(
        (s) =>
          `• **${s.sector}:** Leader is **${s.topCompany.name} (${s.topCompany.symbol})** ($${s.topCompany.marketCapBillions}B)`
      )
      .join("\n");
    return {
      answer: `**Richest Companies by Sector / Investment Theme:**\n\n${sec}\n\nCheck the **Rankings → Sector Leaders** tab for all 8 global sectors and runners-up.`,
      relatedIds: ["nvda", "aapl", "aramco"],
    };
  }

  if (q.includes("crypto") || q.includes("bitcoin") || q.includes("altcoin")) {
    return {
      answer: `**Crypto Investing Basics & Market Snapshot:**\n\n• **Bitcoin (BTC)** remains the dominant store-of-value asset (~$1.93T market cap), driven by spot ETF inflows and fixed 21M supply.\n• **Ethereum (ETH)** & **Solana (SOL)** lead smart-contract DeFi and L1/L2 adoption.\n• **Risk Management:** Crypto is high-volatility; many investors use Dollar-Cost Averaging (DCA), keep core allocation in BTC/ETH, and never invest emergency funds.\n\n*Disclaimer: Crypto assets carry high risk. Do your own research (DYOR).*`,
      relatedIds: ["bitcoin", "ethereum", "solana"],
    };
  }

  if (
    q.includes("invest") ||
    q.includes("beginner") ||
    q.includes("portfolio") ||
    q.includes("sip") ||
    q.includes("pe") ||
    q.includes("p/e")
  ) {
    return {
      answer: `**Smart Investing Framework:**\n\n1. **Core Allocation (60–70%):** Broad index funds (like NIFTY 50 or S&P 500) give instant diversification and steady compounding.\n2. **Quality Growth Stocks (20–30%):** Look for strong ROE (>15%), manageable debt, growing revenue, and reasonable P/E relative to peers.\n3. **Satellite / High-Risk (5–10%):** High-growth AI/semiconductor plays or top-cap Crypto (BTC/ETH).\n4. **Emergency Fund First:** Keep 6 months of expenses in liquid cash before investing.\n\nAsk me about any specific stock (e.g., *NVDA, RELIANCE, AAPL, TCS*) or crypto (*BTC, SOL*) for live metrics!\n\n*Disclaimer: Educational guidance only, not personalized financial advice.*`,
      relatedIds: ["nifty-50", "sp-500", "bitcoin"],
    };
  }

  return {
    answer: `I'm **FinPulse AI**, your investment & market research assistant.\n\nYou can ask me about:\n• **Specific Stocks & Crypto:** e.g. *"Tell me about NVDA"* or *"Compare RELIANCE and TCS"*\n• **Global Rankings:** e.g. *"Who are the richest companies and billionaires?"*\n• **Sector Leaders:** e.g. *"Which company leads the AI or Energy sector?"*\n• **Investing Concepts:** e.g. *"How to build a diversified portfolio?"* or *"What is P/E ratio?"*\n\n*Note: Always verify fundamentals and consult a certified advisor for personal financial decisions.*`,
    relatedIds: ["nvda", "reliance", "bitcoin"],
  };
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      question?: string;
      history?: ChatMsg[];
    };
    const question = (body.question || "").trim();
    if (!question) {
      return NextResponse.json(
        { error: "Question is required" },
        { status: 400 }
      );
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (apiKey) {
      try {
        const marketSummary = ALL_ASSETS.slice(0, 18)
          .map(
            (a) =>
              `${a.symbol} (${a.name}): ${a.currency} ${a.price} (${a.changePercent}%), MCap ${a.marketCap || "N/A"}, PE ${a.peRatio || "N/A"}, Sector ${a.sector}`
          )
          .join("\n");

        const systemPrompt = `You are FinPulse AI, a concise, helpful global stock & crypto investment Q&A assistant. Respond in the same language/style as the user (English or Hinglish). Use the live FinPulse market snapshot below when relevant. Always end with a brief 1-line educational disclaimer.\n\nLive Market Snapshot:\n${marketSummary}`;

        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              contents: [
                {
                  role: "user",
                  parts: [{ text: `${systemPrompt}\n\nUser Question: ${question}` }],
                },
              ],
            }),
          }
        );

        if (res.ok) {
          const data = await res.json();
          const text =
            data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
          if (text) {
            const fallback = buildSmartFallbackAnswer(question);
            return NextResponse.json({
              answer: text,
              relatedIds: fallback.relatedIds,
              poweredBy: "gemini",
            });
          }
        }
      } catch {
        // fallback to local engine
      }
    }

    const fallback = buildSmartFallbackAnswer(question);
    return NextResponse.json({
      answer: fallback.answer,
      relatedIds: fallback.relatedIds,
      poweredBy: "finpulse-engine",
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to process AI request" },
      { status: 500 }
    );
  }
}

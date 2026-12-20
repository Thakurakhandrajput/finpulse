import { NextResponse } from "next/server";
import { FALLBACK_NEWS } from "@/lib/market-data";
import { NewsItem } from "@/types/market";

interface FeedConfig {
  url: string;
  defaultSource: string;
  defaultCategory: NewsItem["category"];
}

const RSS_FEEDS: FeedConfig[] = [
  {
    url: "https://news.google.com/rss/headlines/section/topic/BUSINESS?hl=en-IN&gl=IN&ceid=IN:en",
    defaultSource: "Google News Business",
    defaultCategory: "Markets",
  },
  {
    url: "https://www.coindesk.com/arc/outboundfeeds/rss/",
    defaultSource: "CoinDesk",
    defaultCategory: "Crypto",
  },
  {
    url: "https://economictimes.indiatimes.com/markets/rssfeeds/1977021501.cms",
    defaultSource: "Economic Times",
    defaultCategory: "Stocks",
  },
];

function decodeHtml(str: string): string {
  return str
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function extractTag(block: string, tag: string): string {
  const regex = new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, "i");
  const match = block.match(regex);
  return match ? decodeHtml(match[1]) : "";
}

function inferCategory(
  title: string,
  fallback: NewsItem["category"]
): NewsItem["category"] {
  const lower = title.toLowerCase();
  if (
    lower.includes("bitcoin") ||
    lower.includes("crypto") ||
    lower.includes("ethereum") ||
    lower.includes("solana") ||
    lower.includes("token") ||
    lower.includes("blockchain")
  ) {
    return "Crypto";
  }
  if (
    lower.includes("rbi") ||
    lower.includes("fed") ||
    lower.includes("inflation") ||
    lower.includes("gdp") ||
    lower.includes("rate")
  ) {
    return "Economy";
  }
  if (
    lower.includes("ai") ||
    lower.includes("nvidia") ||
    lower.includes("apple") ||
    lower.includes("tech") ||
    lower.includes("microsoft")
  ) {
    return "Tech";
  }
  if (
    lower.includes("stock") ||
    lower.includes("share") ||
    lower.includes("ipo") ||
    lower.includes("earnings") ||
    lower.includes("nifty") ||
    lower.includes("sensex")
  ) {
    return "Stocks";
  }
  return fallback;
}

async function fetchRssFeed(feed: FeedConfig): Promise<NewsItem[]> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3500);
    const res = await fetch(feed.url, {
      signal: controller.signal,
      headers: { "User-Agent": "Mozilla/5.0" },
      next: { revalidate: 120 },
    });
    clearTimeout(timer);
    if (!res.ok) return [];

    const xml = await res.text();
    const items = xml.match(/<item>[\s\S]*?<\/item>/gi) ?? [];
    const parsed: NewsItem[] = [];

    for (let i = 0; i < Math.min(items.length, 8); i++) {
      const block = items[i];
      let title = extractTag(block, "title");
      const link = extractTag(block, "link");
      const description = extractTag(block, "description");
      const pubDate = extractTag(block, "pubDate");
      let source = extractTag(block, "source") || feed.defaultSource;

      // Google News titles often end with " - Source Name"
      if (feed.defaultSource === "Google News Business" && title.includes(" - ")) {
        const parts = title.split(" - ");
        const last = parts.pop();
        if (last && last.length < 40) {
          source = last;
          title = parts.join(" - ");
        }
      }

      if (!title || !link) continue;

      const summary =
        description && description.length > 25 && description !== title
          ? description.slice(0, 180) + (description.length > 180 ? "…" : "")
          : `Read full coverage from ${source} on the latest market developments.`;

      parsed.push({
        id: `rss-${Buffer.from(link).toString("base64").slice(0, 14)}`,
        title,
        summary,
        source,
        url: link,
        publishedAt: pubDate
          ? new Date(pubDate).toISOString()
          : new Date().toISOString(),
        category: inferCategory(title, feed.defaultCategory),
      });
    }

    return parsed;
  } catch {
    return [];
  }
}

export async function GET() {
  const results = await Promise.all(RSS_FEEDS.map(fetchRssFeed));
  const combined = results.flat();

  if (combined.length === 0) {
    return NextResponse.json({
      news: FALLBACK_NEWS,
      live: false,
      updatedAt: new Date().toISOString(),
    });
  }

  // Sort newest first & deduplicate by title prefix
  const seen = new Set<string>();
  const deduped = combined
    .sort(
      (a, b) =>
        new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
    )
    .filter((item) => {
      const key = item.title.toLowerCase().slice(0, 45);
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .slice(0, 24);

  return NextResponse.json({
    news: deduped,
    live: true,
    updatedAt: new Date().toISOString(),
  });
}

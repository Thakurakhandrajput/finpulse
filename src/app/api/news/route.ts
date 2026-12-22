import { NextRequest, NextResponse } from "next/server";
import { FALLBACK_NEWS } from "@/lib/market-data";
import { NewsItem } from "@/types/market";

interface FeedConfig {
  url: string;
  defaultSource: string;
  defaultCategory: NewsItem["category"];
  isGoogleNews?: boolean;
}

const VALID_COUNTRIES: Record<string, string> = {
  IN: "IN",
  US: "US",
  GB: "GB",
  AE: "AE",
  JP: "JP",
  DE: "DE",
  SG: "SG",
  AU: "AU",
  FR: "FR",
  ES: "ES",
  GLOBAL: "US",
};

const VALID_LANGS: Record<string, string> = {
  en: "en",
  hi: "hi",
  de: "de",
  ja: "ja",
  ar: "ar",
  fr: "fr",
  es: "es",
};

function buildFeedsForRegion(country: string, lang: string): FeedConfig[] {
  const gl = VALID_COUNTRIES[country] || "IN";
  const hl = VALID_LANGS[lang] || "en";
  const ceid = `${gl}:${hl}`;

  const feeds: FeedConfig[] = [
    {
      url: `https://news.google.com/rss/headlines/section/topic/BUSINESS?hl=${hl}-${gl}&gl=${gl}&ceid=${ceid}`,
      defaultSource: "Google News Business",
      defaultCategory: "Markets",
      isGoogleNews: true,
    },
    {
      // Also search stock market + crypto in the exact chosen language & location
      url: `https://news.google.com/rss/search?q=${encodeURIComponent(
        hl === "hi"
          ? "शेयर बाजार OR निफ्टी OR क्रिप्टो"
          : hl === "ja"
          ? "株式市場 OR 日経 OR 暗号資産"
          : hl === "de"
          ? "Aktienmarkt OR DAX OR Krypto"
          : hl === "ar"
          ? "أسواق الأسهم OR الاقتصاد OR العملات الرقمية"
          : hl === "fr"
          ? "bourse OR marchés financiers OR crypto"
          : hl === "es"
          ? "bolsa de valores OR mercados OR criptomonedas"
          : "stock market OR crypto OR finance"
      )}&hl=${hl}-${gl}&gl=${gl}&ceid=${ceid}`,
      defaultSource: "Google News Markets",
      defaultCategory: "Stocks",
      isGoogleNews: true,
    },
  ];

  if (hl === "en") {
    feeds.push({
      url: "https://www.coindesk.com/arc/outboundfeeds/rss/",
      defaultSource: "CoinDesk",
      defaultCategory: "Crypto",
    });
    if (gl === "IN") {
      feeds.push({
        url: "https://economictimes.indiatimes.com/markets/rssfeeds/1977021501.cms",
        defaultSource: "Economic Times",
        defaultCategory: "Stocks",
      });
    }
  }

  return feeds;
}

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
    lower.includes("blockchain") ||
    lower.includes("क्रिप्टो") ||
    lower.includes("बिटकॉइन")
  ) {
    return "Crypto";
  }
  if (
    lower.includes("rbi") ||
    lower.includes("fed") ||
    lower.includes("inflation") ||
    lower.includes("gdp") ||
    lower.includes("rate") ||
    lower.includes("अर्थव्यवस्था") ||
    lower.includes("महंगाई")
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
    lower.includes("sensex") ||
    lower.includes("शेयर") ||
    lower.includes("निफ्टी") ||
    lower.includes("सेंसेक्स")
  ) {
    return "Stocks";
  }
  return fallback;
}

async function fetchRssFeed(
  feed: FeedConfig,
  country: string,
  lang: string
): Promise<NewsItem[]> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3800);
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

    for (let i = 0; i < Math.min(items.length, 10); i++) {
      const block = items[i];
      let title = extractTag(block, "title");
      const link = extractTag(block, "link");
      const description = extractTag(block, "description");
      const pubDate = extractTag(block, "pubDate");
      let source = extractTag(block, "source") || feed.defaultSource;

      if (feed.isGoogleNews && title.includes(" - ")) {
        const parts = title.split(" - ");
        const last = parts.pop();
        if (last && last.length < 45) {
          source = last;
          title = parts.join(" - ");
        }
      }

      if (!title || !link) continue;

      const summary =
        description && description.length > 25 && description !== title
          ? description.slice(0, 180) + (description.length > 180 ? "…" : "")
          : `Coverage from ${source} (${country} • ${lang.toUpperCase()})`;

      parsed.push({
        id: `rss-${country}-${lang}-${Buffer.from(link)
          .toString("base64")
          .slice(0, 14)}`,
        title,
        summary,
        source,
        url: link,
        publishedAt: pubDate
          ? new Date(pubDate).toISOString()
          : new Date().toISOString(),
        category: inferCategory(title, feed.defaultCategory),
        country,
        language: lang,
      });
    }

    return parsed;
  } catch {
    return [];
  }
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const country = (searchParams.get("country") || "IN").toUpperCase();
  const lang = (searchParams.get("lang") || "en").toLowerCase();

  const feeds = buildFeedsForRegion(country, lang);
  const results = await Promise.all(
    feeds.map((f) => fetchRssFeed(f, country, lang))
  );
  const combined = results.flat();

  if (combined.length === 0) {
    return NextResponse.json({
      news: FALLBACK_NEWS,
      live: false,
      country,
      lang,
      updatedAt: new Date().toISOString(),
    });
  }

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
    country,
    lang,
    updatedAt: new Date().toISOString(),
  });
}

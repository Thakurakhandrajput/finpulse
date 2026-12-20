import { Asset, NewsItem, PricePoint, Timeframe } from "@/types/market";

export const INDICES_DATA: Asset[] = [
  {
    id: "nifty-50",
    symbol: "NIFTY 50",
    name: "NSE NIFTY 50 Index",
    type: "index",
    exchange: "NSE",
    currency: "INR",
    price: 24188.65,
    change: 192.4,
    changePercent: 0.8,
    dayHigh: 24240.1,
    dayLow: 23980.25,
    high52w: 26277.35,
    low52w: 21137.2,
    sector: "Indian Benchmark",
    description:
      "The NIFTY 50 is the flagship index of the National Stock Exchange of India, tracking the behavior of a portfolio of 50 largest and most liquid Indian companies.",
    sparkline: [23990, 24020, 24005, 24080, 24110, 24095, 24145, 24188.65],
    logoColor: "#2563eb",
  },
  {
    id: "sensex",
    symbol: "SENSEX",
    name: "BSE SENSEX",
    type: "index",
    exchange: "BSE",
    currency: "INR",
    price: 79842.15,
    change: 615.8,
    changePercent: 0.78,
    dayHigh: 79995.0,
    dayLow: 79210.4,
    high52w: 85978.25,
    low52w: 70001.6,
    sector: "Indian Benchmark",
    description:
      "The S&P BSE SENSEX is a free-float market-weighted stock market index of 30 well-established and financially sound companies listed on the Bombay Stock Exchange.",
    sparkline: [79220, 79310, 79280, 79490, 79600, 79550, 79740, 79842.15],
    logoColor: "#0ea5e9",
  },
  {
    id: "sp-500",
    symbol: "S&P 500",
    name: "Standard & Poor's 500",
    type: "index",
    exchange: "INDEXSP",
    currency: "USD",
    price: 5982.72,
    change: 44.18,
    changePercent: 0.74,
    dayHigh: 5994.2,
    dayLow: 5935.1,
    high52w: 6099.97,
    low52w: 4682.11,
    sector: "US Benchmark",
    description:
      "The S&P 500 tracks the stock performance of 500 of the largest companies listed on stock exchanges in the United States.",
    sparkline: [5938, 5945, 5940, 5955, 5968, 5962, 5975, 5982.72],
    logoColor: "#16a34a",
  },
  {
    id: "nasdaq",
    symbol: "NASDAQ",
    name: "NASDAQ Composite",
    type: "index",
    exchange: "INDEXNASDAQ",
    currency: "USD",
    price: 19654.3,
    change: 214.85,
    changePercent: 1.11,
    dayHigh: 19710.5,
    dayLow: 19430.0,
    high52w: 20204.58,
    low52w: 14477.57,
    sector: "US Tech Benchmark",
    description:
      "The Nasdaq Composite is a stock market index that includes almost all stocks listed on the Nasdaq stock exchange, heavily weighted toward technology.",
    sparkline: [19440, 19480, 19465, 19530, 19590, 19575, 19620, 19654.3],
    logoColor: "#7c3aed",
  },
];

export const STOCKS_DATA: Asset[] = [
  {
    id: "reliance",
    symbol: "RELIANCE.NS",
    name: "Reliance Industries Ltd",
    type: "stock",
    exchange: "NSE",
    currency: "INR",
    price: 1284.5,
    change: 18.75,
    changePercent: 1.48,
    marketCap: "₹17.38T",
    volume24h: "8.42M",
    dayHigh: 1291.0,
    dayLow: 1263.2,
    high52w: 1608.8,
    low52w: 1217.0,
    peRatio: 25.4,
    dividendYield: "0.39%",
    sector: "Energy & Telecom",
    description:
      "Reliance Industries Limited is an Indian multinational conglomerate headquartered in Mumbai, with businesses across energy, petrochemicals, natural gas, retail, entertainment, and digital services (Jio).",
    sparkline: [1265, 1268, 1271, 1269, 1276, 1280, 1278, 1284.5],
    logoColor: "#1d4ed8",
  },
  {
    id: "tcs",
    symbol: "TCS.NS",
    name: "Tata Consultancy Services",
    type: "stock",
    exchange: "NSE",
    currency: "INR",
    price: 4168.9,
    change: -24.1,
    changePercent: -0.57,
    marketCap: "₹15.08T",
    volume24h: "2.15M",
    dayHigh: 4205.0,
    dayLow: 4152.3,
    high52w: 4592.25,
    low52w: 3591.5,
    peRatio: 31.2,
    dividendYield: "1.34%",
    sector: "IT Services",
    description:
      "Tata Consultancy Services is an Indian multinational information technology services and consulting company headquartered in Mumbai, part of the Tata Group.",
    sparkline: [4195, 4190, 4188, 4175, 4182, 4170, 4165, 4168.9],
    logoColor: "#4338ca",
  },
  {
    id: "hdfcbank",
    symbol: "HDFCBANK.NS",
    name: "HDFC Bank Limited",
    type: "stock",
    exchange: "NSE",
    currency: "INR",
    price: 1762.35,
    change: 21.45,
    changePercent: 1.23,
    marketCap: "₹13.45T",
    volume24h: "14.8M",
    dayHigh: 1769.9,
    dayLow: 1738.0,
    high52w: 1880.0,
    low52w: 1363.55,
    peRatio: 19.8,
    dividendYield: "1.11%",
    sector: "Banking & Finance",
    description:
      "HDFC Bank Limited is India's largest private sector bank by assets and market capitalization, offering retail banking, wholesale banking, and treasury services.",
    sparkline: [1740, 1744, 1741, 1750, 1755, 1752, 1759, 1762.35],
    logoColor: "#0f766e",
  },
  {
    id: "infy",
    symbol: "INFY.NS",
    name: "Infosys Limited",
    type: "stock",
    exchange: "NSE",
    currency: "INR",
    price: 1924.8,
    change: 14.6,
    changePercent: 0.76,
    marketCap: "₹7.99T",
    volume24h: "5.61M",
    dayHigh: 1932.5,
    dayLow: 1906.0,
    high52w: 2006.45,
    low52w: 1358.35,
    peRatio: 29.1,
    dividendYield: "2.03%",
    sector: "IT Services",
    description:
      "Infosys Limited is a global leader in next-generation digital services and consulting, enabling clients in more than 56 countries to navigate their digital transformation.",
    sparkline: [1910, 1912, 1909, 1917, 1921, 1919, 1922, 1924.8],
    logoColor: "#0284c7",
  },
  {
    id: "nvda",
    symbol: "NVDA",
    name: "NVIDIA Corporation",
    type: "stock",
    exchange: "NASDAQ",
    currency: "USD",
    price: 138.25,
    change: 4.12,
    changePercent: 3.07,
    marketCap: "$3.39T",
    volume24h: "218.4M",
    dayHigh: 139.6,
    dayLow: 133.9,
    high52w: 152.89,
    low52w: 47.32,
    peRatio: 54.2,
    dividendYield: "0.03%",
    sector: "Semiconductors & AI",
    description:
      "NVIDIA Corporation designs graphics processing units (GPUs), system-on-a-chip units, and AI computing platforms for data centers, gaming, and autonomous vehicles.",
    sparkline: [134.1, 134.8, 135.4, 135.0, 136.5, 137.2, 137.8, 138.25],
    logoColor: "#16a34a",
  },
  {
    id: "aapl",
    symbol: "AAPL",
    name: "Apple Inc.",
    type: "stock",
    exchange: "NASDAQ",
    currency: "USD",
    price: 249.8,
    change: 2.35,
    changePercent: 0.95,
    marketCap: "$3.78T",
    volume24h: "42.1M",
    dayHigh: 251.1,
    dayLow: 246.9,
    high52w: 254.28,
    low52w: 164.08,
    peRatio: 39.4,
    dividendYield: "0.40%",
    sector: "Consumer Tech",
    description:
      "Apple Inc. designs, manufactures, and markets smartphones, personal computers, tablets, wearables, and accessories, along with a fast-growing Services ecosystem.",
    sparkline: [247.4, 247.9, 248.1, 248.5, 249.0, 248.7, 249.4, 249.8],
    logoColor: "#334155",
  },
  {
    id: "tsla",
    symbol: "TSLA",
    name: "Tesla, Inc.",
    type: "stock",
    exchange: "NASDAQ",
    currency: "USD",
    price: 421.6,
    change: -8.45,
    changePercent: -1.96,
    marketCap: "$1.35T",
    volume24h: "88.9M",
    dayHigh: 433.2,
    dayLow: 418.1,
    high52w: 488.54,
    low52w: 138.8,
    peRatio: 112.5,
    dividendYield: "—",
    sector: "EV & Clean Energy",
    description:
      "Tesla, Inc. designs, develops, manufactures, and sells electric vehicles, energy generation and storage systems, and autonomous driving software.",
    sparkline: [430.0, 428.5, 429.2, 425.1, 423.8, 424.5, 422.1, 421.6],
    logoColor: "#dc2626",
  },
  {
    id: "msft",
    symbol: "MSFT",
    name: "Microsoft Corporation",
    type: "stock",
    exchange: "NASDAQ",
    currency: "USD",
    price: 437.9,
    change: 5.2,
    changePercent: 1.2,
    marketCap: "$3.25T",
    volume24h: "21.6M",
    dayHigh: 439.8,
    dayLow: 432.1,
    high52w: 468.35,
    low52w: 366.5,
    peRatio: 36.1,
    dividendYield: "0.75%",
    sector: "Cloud & Enterprise AI",
    description:
      "Microsoft Corporation develops and supports software, services, devices, and cloud infrastructure (Azure, Office 365, GitHub, Copilot) worldwide.",
    sparkline: [432.7, 433.5, 434.2, 434.0, 435.8, 436.4, 437.1, 437.9],
    logoColor: "#0284c7",
  },
];

export const CRYPTO_DATA: Asset[] = [
  {
    id: "bitcoin",
    symbol: "BTC",
    name: "Bitcoin",
    type: "crypto",
    exchange: "CRYPTO",
    currency: "USD",
    price: 97420.5,
    change: 2180.4,
    changePercent: 2.29,
    marketCap: "$1.93T",
    volume24h: "$54.2B",
    dayHigh: 98150.0,
    dayLow: 94890.0,
    high52w: 108268.0,
    low52w: 38505.0,
    circulatingSupply: "19.80M BTC",
    sector: "Layer 1 • Store of Value",
    description:
      "Bitcoin is the first decentralized peer-to-peer digital currency powered by a proof-of-work blockchain, secured by miners worldwide with a capped supply of 21 million coins.",
    sparkline: [95240, 95600, 95480, 96120, 96550, 96890, 97100, 97420.5],
    logoColor: "#f59e0b",
  },
  {
    id: "ethereum",
    symbol: "ETH",
    name: "Ethereum",
    type: "crypto",
    exchange: "CRYPTO",
    currency: "USD",
    price: 3418.75,
    change: 94.3,
    changePercent: 2.84,
    marketCap: "$411.8B",
    volume24h: "$26.9B",
    dayHigh: 3465.0,
    dayLow: 3310.2,
    high52w: 4107.0,
    low52w: 2116.0,
    circulatingSupply: "120.4M ETH",
    sector: "Smart Contracts • L1",
    description:
      "Ethereum is a decentralized open-source blockchain platform with smart contract functionality, powering DeFi, NFTs, and Layer-2 scaling rollups.",
    sparkline: [3324, 3340, 3335, 3368, 3380, 3395, 3405, 3418.75],
    logoColor: "#6366f1",
  },
  {
    id: "solana",
    symbol: "SOL",
    name: "Solana",
    type: "crypto",
    exchange: "CRYPTO",
    currency: "USD",
    price: 194.6,
    change: 7.85,
    changePercent: 4.2,
    marketCap: "$93.2B",
    volume24h: "$6.4B",
    dayHigh: 198.4,
    dayLow: 185.9,
    high52w: 263.83,
    low52w: 78.2,
    circulatingSupply: "479.1M SOL",
    sector: "High-Throughput L1",
    description:
      "Solana is a high-performance blockchain supporting builders around the world creating crypto apps that scale with sub-second finality and low fees.",
    sparkline: [186.7, 188.2, 187.5, 190.1, 191.4, 192.8, 193.5, 194.6],
    logoColor: "#14b8a6",
  },
  {
    id: "ripple",
    symbol: "XRP",
    name: "XRP",
    type: "crypto",
    exchange: "CRYPTO",
    currency: "USD",
    price: 2.28,
    change: 0.09,
    changePercent: 4.11,
    marketCap: "$130.6B",
    volume24h: "$7.8B",
    dayHigh: 2.34,
    dayLow: 2.17,
    high52w: 2.9,
    low52w: 0.39,
    circulatingSupply: "57.2B XRP",
    sector: "Payments & Settlement",
    description:
      "XRP is the native digital asset of the XRP Ledger, built for fast, low-cost cross-border payments and institutional liquidity.",
    sparkline: [2.19, 2.2, 2.21, 2.23, 2.24, 2.26, 2.27, 2.28],
    logoColor: "#0ea5e9",
  },
  {
    id: "binancecoin",
    symbol: "BNB",
    name: "BNB",
    type: "crypto",
    exchange: "CRYPTO",
    currency: "USD",
    price: 682.4,
    change: -5.2,
    changePercent: -0.76,
    marketCap: "$98.3B",
    volume24h: "$1.9B",
    dayHigh: 691.0,
    dayLow: 678.5,
    high52w: 793.35,
    low52w: 298.4,
    circulatingSupply: "144.0M BNB",
    sector: "Exchange & Smart Chain",
    description:
      "BNB powers the BNB Chain ecosystem and serves as the utility token for trading fee discounts, DeFi, and Web3 applications.",
    sparkline: [687.6, 686.5, 685.9, 684.0, 683.2, 683.8, 682.9, 682.4],
    logoColor: "#eab308",
  },
  {
    id: "dogecoin",
    symbol: "DOGE",
    name: "Dogecoin",
    type: "crypto",
    exchange: "CRYPTO",
    currency: "USD",
    price: 0.324,
    change: 0.015,
    changePercent: 4.85,
    marketCap: "$47.7B",
    volume24h: "$3.8B",
    dayHigh: 0.331,
    dayLow: 0.307,
    high52w: 0.483,
    low52w: 0.075,
    circulatingSupply: "147.2B DOGE",
    sector: "Community • Payments",
    description:
      "Dogecoin is an open-source peer-to-peer digital currency featuring the Shiba Inu mascot, widely used for tipping and micro-transactions.",
    sparkline: [0.309, 0.311, 0.313, 0.316, 0.318, 0.32, 0.322, 0.324],
    logoColor: "#d97706",
  },
];

export const ALL_ASSETS: Asset[] = [
  ...INDICES_DATA,
  ...STOCKS_DATA,
  ...CRYPTO_DATA,
];

export const FALLBACK_NEWS: NewsItem[] = [
  {
    id: "news-1",
    title:
      "Nifty 50, Sensex rally as banking and IT heavyweights lead broad-based buying",
    summary:
      "Indian benchmark indices closed higher with HDFC Bank, Reliance Industries, and Infosys driving institutional inflows across sectors.",
    source: "Economic Times Markets",
    url: "https://economictimes.indiatimes.com/markets",
    publishedAt: new Date(Date.now() - 25 * 60 * 1000).toISOString(),
    category: "Markets",
    relatedSymbols: ["NIFTY 50", "SENSEX", "HDFCBANK.NS", "RELIANCE.NS"],
  },
  {
    id: "news-2",
    title:
      "Bitcoin reclaims $97,000 level as spot ETF inflows accelerate into year-end",
    summary:
      "Institutional demand for spot Bitcoin and Ethereum ETFs picked up pace, lifting major Layer-1 tokens including Solana and XRP.",
    source: "CoinDesk",
    url: "https://www.coindesk.com/markets",
    publishedAt: new Date(Date.now() - 55 * 60 * 1000).toISOString(),
    category: "Crypto",
    relatedSymbols: ["BTC", "ETH", "SOL", "XRP"],
  },
  {
    id: "news-3",
    title:
      "NVIDIA extends AI data-center momentum as hyperscalers boost 2027 capex forecasts",
    summary:
      "Cloud giants Microsoft, Alphabet, and Meta signaled sustained spending on next-generation GPU clusters, pushing semiconductor stocks higher.",
    source: "Yahoo Finance",
    url: "https://finance.yahoo.com",
    publishedAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    category: "Stocks",
    relatedSymbols: ["NVDA", "MSFT"],
  },
  {
    id: "news-4",
    title:
      "Reliance Jio & Retail expansion keeps analysts bullish on long-term EBITDA growth",
    summary:
      "Brokerages highlight improving telecom ARPU and steady retail store additions as key catalysts for Reliance Industries.",
    source: "Moneycontrol",
    url: "https://www.moneycontrol.com/news/business/markets/",
    publishedAt: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
    category: "Stocks",
    relatedSymbols: ["RELIANCE.NS"],
  },
  {
    id: "news-5",
    title:
      "Solana DeFi TVL hits fresh quarterly peak amid surging DEX trading volume",
    summary:
      "Low transaction fees and high throughput continue to attract retail and institutional liquidity to Solana-based decentralized exchanges.",
    source: "CoinTelegraph",
    url: "https://cointelegraph.com",
    publishedAt: new Date(Date.now() - 4.5 * 60 * 60 * 1000).toISOString(),
    category: "Crypto",
    relatedSymbols: ["SOL", "ETH"],
  },
  {
    id: "news-6",
    title:
      "Global central banks signal data-dependent rate path as inflation cools steadily",
    summary:
      "Bond yields stabilized while equity and digital asset markets welcomed softer core inflation prints across major economies.",
    source: "Reuters Business",
    url: "https://www.reuters.com/markets/",
    publishedAt: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
    category: "Economy",
    relatedSymbols: ["S&P 500", "NASDAQ"],
  },
];

/**
 * Generates deterministic, realistic historical price series for any asset & timeframe
 * anchored to its current live price.
 */
export function generateHistoricalSeries(
  asset: Asset,
  timeframe: Timeframe
): PricePoint[] {
  const counts: Record<Timeframe, number> = {
    "1D": 24,
    "1W": 28,
    "1M": 30,
    "1Y": 52,
    ALL: 60,
  };
  const volatility: Record<Timeframe, number> = {
    "1D": 0.006,
    "1W": 0.015,
    "1M": 0.035,
    "1Y": 0.12,
    ALL: 0.25,
  };

  const count = counts[timeframe];
  const vol = volatility[timeframe] * (asset.type === "crypto" ? 1.6 : 1);
  const endPrice = asset.price;
  const trendSign = asset.changePercent >= 0 ? 1 : -1;

  // Deterministic seed from asset id + timeframe
  let seed = 0;
  const key = `${asset.id}-${timeframe}`;
  for (let i = 0; i < key.length; i++) {
    seed = (seed * 31 + key.charCodeAt(i)) % 100000;
  }
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  const points: PricePoint[] = [];
  const startOffset =
    timeframe === "1D"
      ? (asset.changePercent / 100) * endPrice
      : trendSign * vol * 0.55 * endPrice;
  let current = Math.max(endPrice * 0.2, endPrice - startOffset);

  const now = 1797782800000;
  const stepMs: Record<Timeframe, number> = {
    "1D": 30 * 60 * 1000,
    "1W": 6 * 60 * 60 * 1000,
    "1M": 24 * 60 * 60 * 1000,
    "1Y": 7 * 24 * 60 * 60 * 1000,
    ALL: 30 * 24 * 60 * 60 * 1000,
  };

  for (let i = 0; i < count; i++) {
    const progress = i / (count - 1);
    const target = current + (endPrice - current) * (progress * 0.35);
    const noise = (rand() - 0.48) * vol * 0.35 * endPrice;
    current = i === count - 1 ? endPrice : Math.max(0.0001, target + noise);

    const ts = new Date(now - (count - 1 - i) * stepMs[timeframe]);
    const label =
      timeframe === "1D"
        ? ts.toLocaleTimeString("en-US", {
            hour: "2-digit",
            minute: "2-digit",
          })
        : timeframe === "1W" || timeframe === "1M"
        ? ts.toLocaleDateString("en-US", { month: "short", day: "numeric" })
        : ts.toLocaleDateString("en-US", { month: "short", year: "2-digit" });

    points.push({
      time: label,
      price: Number(current.toFixed(endPrice < 10 ? 4 : 2)),
    });
  }

  return points;
}

export function formatCurrency(price: number, currency: "USD" | "INR"): string {
  const decimals = price < 1 ? 4 : price < 10 ? 3 : 2;
  if (currency === "INR") {
    return (
      "₹" +
      price.toLocaleString("en-IN", {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      })
    );
  }
  return (
    "$" +
    price.toLocaleString("en-US", {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    })
  );
}

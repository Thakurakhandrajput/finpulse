export type AssetType = "stock" | "crypto" | "index";

export type Timeframe = "1D" | "1W" | "1M" | "1Y" | "ALL";

export interface PricePoint {
  time: string;
  price: number;
}

export interface Asset {
  id: string;
  symbol: string;
  name: string;
  type: AssetType;
  exchange?: string;
  currency: "USD" | "INR";
  price: number;
  change: number;
  changePercent: number;
  marketCap?: string;
  volume24h?: string;
  dayHigh: number;
  dayLow: number;
  high52w: number;
  low52w: number;
  peRatio?: number;
  dividendYield?: string;
  circulatingSupply?: string;
  sector: string;
  description: string;
  sparkline: number[];
  logoColor: string;
  image?: string;
}

export interface NewsItem {
  id: string;
  title: string;
  summary: string;
  source: string;
  url: string;
  publishedAt: string;
  category: "Markets" | "Stocks" | "Crypto" | "Economy" | "Tech";
  relatedSymbols?: string[];
  imageUrl?: string;
}

export interface UserProfile {
  id: string;
  name: string;
  handle: string;
  email: string;
  bio: string;
  avatarColor: string;
  joinedAt: string;
  watchlist: string[];
}

export type Sentiment = "bullish" | "bearish" | "neutral";

export interface AssetComment {
  id: string;
  assetId: string;
  userId: string;
  userName: string;
  userHandle: string;
  avatarColor: string;
  content: string;
  sentiment: Sentiment;
  likes: number;
  likedBy: string[];
  createdAt: string;
}

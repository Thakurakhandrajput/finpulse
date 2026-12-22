export type AssetType = "stock" | "crypto" | "index";

export type Timeframe = "1D" | "1W" | "1M" | "1Y" | "ALL";

export type CurrencyCode =
  | "USD"
  | "INR"
  | "EUR"
  | "GBP"
  | "JPY"
  | "AED"
  | "SGD"
  | "AUD"
  | "CHF"
  | "HKD"
  | "SAR";

export type DisplayCurrency = "NATIVE" | CurrencyCode;

export type MarketRegion =
  | "India"
  | "US"
  | "Europe"
  | "Asia"
  | "Middle East"
  | "Global";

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
  region?: MarketRegion;
  country?: string;
  currency: CurrencyCode;
  price: number;
  change: number;
  changePercent: number;
  marketCap?: string;
  marketCapUsd?: number; // in billions USD for sorting/conversion
  volume24h?: string;
  dayHigh: number;
  dayLow: number;
  high52w: number;
  low52w: number;
  peRatio?: number;
  eps?: string;
  beta?: number;
  dividendYield?: string;
  revenue?: string;
  profitMargin?: string;
  roe?: string;
  analystRating?: "Strong Buy" | "Buy" | "Hold" | "Neutral";
  ceo?: string;
  headquarters?: string;
  founded?: string;
  website?: string;
  circulatingSupply?: string;
  maxSupply?: string;
  ath?: number;
  rank?: number;
  keyHighlights?: string[];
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
  country?: string;
  language?: string;
}

export interface RichestCompany {
  rank: number;
  assetId?: string;
  symbol: string;
  name: string;
  country: string;
  countryCode: string;
  sector: string;
  marketCapBillions: number; // USD billions
  priceUsd: number;
  changePercent: number;
  revenueBillions?: number;
  peRatio?: number;
  logoColor: string;
}

export interface Billionaire {
  rank: number;
  name: string;
  netWorthBillions: number; // USD billions
  changeBillions: number;
  source: string;
  companyAssetId?: string;
  industry: string;
  country: string;
  countryCode: string;
  age?: number;
}

export interface SectorLeader {
  sector: string;
  themeTitle: string;
  description: string;
  icon: string;
  topCompany: {
    name: string;
    symbol: string;
    assetId?: string;
    country: string;
    marketCapBillions: number;
    changePercent: number;
  };
  runnersUp: Array<{
    name: string;
    symbol: string;
    assetId?: string;
    country: string;
    marketCapBillions: number;
    changePercent: number;
  }>;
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

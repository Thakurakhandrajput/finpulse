"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import {
  CRYPTO_DATA,
  FALLBACK_NEWS,
  INDICES_DATA,
  STOCKS_DATA,
} from "@/lib/market-data";
import {
  Asset,
  AssetComment,
  NewsItem,
  Sentiment,
  UserProfile,
} from "@/types/market";

const AVATAR_COLORS = [
  "#2563eb",
  "#7c3aed",
  "#059669",
  "#d97706",
  "#dc2626",
  "#0891b2",
];

const SEED_COMMENTS: AssetComment[] = [
  {
    id: "c-1",
    assetId: "bitcoin",
    userId: "seed-1",
    userName: "Aarav Mehta",
    userHandle: "aarav_trades",
    avatarColor: "#f59e0b",
    content:
      "Spot ETF inflows are holding strong above $95K support. Watching $100K psychological breakout next.",
    sentiment: "bullish",
    likes: 18,
    likedBy: [],
    createdAt: new Date(Date.now() - 35 * 60 * 1000).toISOString(),
  },
  {
    id: "c-2",
    assetId: "bitcoin",
    userId: "seed-2",
    userName: "Priya Nair",
    userHandle: "priya_macro",
    avatarColor: "#7c3aed",
    content:
      "Funding rates look slightly heated on perpetuals, expecting a quick retest of $94.5K before leg up.",
    sentiment: "neutral",
    likes: 7,
    likedBy: [],
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "c-3",
    assetId: "reliance",
    userId: "seed-3",
    userName: "Rohan Sharma",
    userHandle: "rohan_nse",
    avatarColor: "#2563eb",
    content:
      "Jio tariff hike impact + retail margin expansion should reflect nicely in upcoming quarterly numbers.",
    sentiment: "bullish",
    likes: 14,
    likedBy: [],
    createdAt: new Date(Date.now() - 90 * 60 * 1000).toISOString(),
  },
  {
    id: "c-4",
    assetId: "nvda",
    userId: "seed-4",
    userName: "Dev Patel",
    userHandle: "dev_quant",
    avatarColor: "#16a34a",
    content:
      "Blackwell supply ramp is still the biggest catalyst in semis. Data center demand shows zero slowdown.",
    sentiment: "bullish",
    likes: 23,
    likedBy: [],
    createdAt: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
  },
];

interface AppContextValue {
  indices: Asset[];
  stocks: Asset[];
  crypto: Asset[];
  allAssets: Asset[];
  news: NewsItem[];
  liveFeeds: { crypto: boolean; stocks: boolean; news: boolean };
  lastUpdated: string | null;
  isRefreshing: boolean;
  refreshAll: () => Promise<void>;
  user: UserProfile | null;
  authModalOpen: boolean;
  setAuthModalOpen: (open: boolean) => void;
  createProfile: (input: {
    name: string;
    handle: string;
    email: string;
    bio: string;
  }) => void;
  updateProfile: (updates: Partial<UserProfile>) => void;
  signOut: () => void;
  toggleWatchlist: (assetId: string) => void;
  comments: AssetComment[];
  getCommentsForAsset: (assetId: string) => AssetComment[];
  addComment: (assetId: string, content: string, sentiment: Sentiment) => void;
  toggleLikeComment: (commentId: string) => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

const STORAGE_USER_KEY = "finpulse_user_v1";
const STORAGE_COMMENTS_KEY = "finpulse_comments_v1";

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [indices, setIndices] = useState<Asset[]>(INDICES_DATA);
  const [stocks, setStocks] = useState<Asset[]>(STOCKS_DATA);
  const [crypto, setCrypto] = useState<Asset[]>(CRYPTO_DATA);
  const [news, setNews] = useState<NewsItem[]>(FALLBACK_NEWS);
  const [liveFeeds, setLiveFeeds] = useState({
    crypto: false,
    stocks: false,
    news: false,
  });
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const [user, setUser] = useState<UserProfile | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [comments, setComments] = useState<AssetComment[]>(SEED_COMMENTS);

  // Hydrate user & comments from localStorage
  useEffect(() => {
    try {
      const savedUser = localStorage.getItem(STORAGE_USER_KEY);
      if (savedUser) {
        setUser(JSON.parse(savedUser));
      }
      const savedComments = localStorage.getItem(STORAGE_COMMENTS_KEY);
      if (savedComments) {
        const parsed = JSON.parse(savedComments) as AssetComment[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          setComments(parsed);
        }
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const refreshAll = useCallback(async () => {
    setIsRefreshing(true);
    try {
      const [mktRes, newsRes] = await Promise.all([
        fetch("/api/markets"),
        fetch("/api/news"),
      ]);
      if (mktRes.ok) {
        const mkt = await mktRes.json();
        if (Array.isArray(mkt.indices)) setIndices(mkt.indices);
        if (Array.isArray(mkt.stocks)) setStocks(mkt.stocks);
        if (Array.isArray(mkt.crypto)) setCrypto(mkt.crypto);
        setLiveFeeds((prev) => ({
          ...prev,
          crypto: Boolean(mkt.liveFeeds?.crypto),
          stocks: Boolean(mkt.liveFeeds?.stocks),
        }));
        setLastUpdated(mkt.updatedAt ?? new Date().toISOString());
      }
      if (newsRes.ok) {
        const nData = await newsRes.json();
        if (Array.isArray(nData.news) && nData.news.length > 0) {
          setNews(nData.news);
        }
        setLiveFeeds((prev) => ({ ...prev, news: Boolean(nData.live) }));
      }
    } catch {
      // Keep fallback data on network error
    } finally {
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    refreshAll();
    const interval = setInterval(refreshAll, 60000);
    return () => clearInterval(interval);
  }, [refreshAll]);

  const persistUser = (next: UserProfile | null) => {
    setUser(next);
    try {
      if (next) {
        localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(next));
      } else {
        localStorage.removeItem(STORAGE_USER_KEY);
      }
    } catch {
      // ignore
    }
  };

  const createProfile = (input: {
    name: string;
    handle: string;
    email: string;
    bio: string;
  }) => {
    const cleanHandle = input.handle
      .trim()
      .toLowerCase()
      .replace(/^@/, "")
      .replace(/[^a-z0-9_]/g, "");
    const color =
      AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)];
    const profile: UserProfile = {
      id: `user-${Date.now()}`,
      name: input.name.trim(),
      handle: cleanHandle || "investor",
      email: input.email.trim(),
      bio: input.bio.trim() || "Retail investor tracking equities & crypto.",
      avatarColor: color,
      joinedAt: new Date().toISOString(),
      watchlist: ["bitcoin", "reliance", "nvda"],
    };
    persistUser(profile);
    setAuthModalOpen(false);
  };

  const updateProfile = (updates: Partial<UserProfile>) => {
    if (!user) return;
    persistUser({ ...user, ...updates });
  };

  const signOut = () => {
    persistUser(null);
  };

  const toggleWatchlist = (assetId: string) => {
    if (!user) {
      setAuthModalOpen(true);
      return;
    }
    const exists = user.watchlist.includes(assetId);
    const watchlist = exists
      ? user.watchlist.filter((id) => id !== assetId)
      : [...user.watchlist, assetId];
    persistUser({ ...user, watchlist });
  };

  const persistComments = (next: AssetComment[]) => {
    setComments(next);
    try {
      localStorage.setItem(STORAGE_COMMENTS_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const getCommentsForAsset = (assetId: string) =>
    comments
      .filter((c) => c.assetId === assetId)
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );

  const addComment = (
    assetId: string,
    content: string,
    sentiment: Sentiment
  ) => {
    if (!user) {
      setAuthModalOpen(true);
      return;
    }
    const newComment: AssetComment = {
      id: `c-${Date.now()}`,
      assetId,
      userId: user.id,
      userName: user.name,
      userHandle: user.handle,
      avatarColor: user.avatarColor,
      content: content.trim(),
      sentiment,
      likes: 0,
      likedBy: [],
      createdAt: new Date().toISOString(),
    };
    persistComments([newComment, ...comments]);
  };

  const toggleLikeComment = (commentId: string) => {
    const actorId = user?.id ?? "guest";
    const next = comments.map((c) => {
      if (c.id !== commentId) return c;
      const already = c.likedBy.includes(actorId);
      return {
        ...c,
        likes: already ? Math.max(0, c.likes - 1) : c.likes + 1,
        likedBy: already
          ? c.likedBy.filter((id) => id !== actorId)
          : [...c.likedBy, actorId],
      };
    });
    persistComments(next);
  };

  const allAssets = [...indices, ...stocks, ...crypto];

  return (
    <AppContext.Provider
      value={{
        indices,
        stocks,
        crypto,
        allAssets,
        news,
        liveFeeds,
        lastUpdated,
        isRefreshing,
        refreshAll,
        user,
        authModalOpen,
        setAuthModalOpen,
        createProfile,
        updateProfile,
        signOut,
        toggleWatchlist,
        comments,
        getCommentsForAsset,
        addComment,
        toggleLikeComment,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}

"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInAnonymously,
  signInWithEmailAndPassword,
  signOut as fbSignOut,
} from "firebase/auth";
import {
  addDoc,
  collection,
  doc,
  getDoc,
  onSnapshot,
  orderBy,
  query,
  setDoc,
  updateDoc,
} from "firebase/firestore";
import { auth, db } from "@/lib/firebase";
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
    id: "seed-c-1",
    assetId: "bitcoin",
    userId: "seed-1",
    userName: "Aarav Mehta",
    userHandle: "aarav_trades",
    avatarColor: "#f59e0b",
    content:
      "Spot ETF inflows are holding strong. Watching key resistance breakout next.",
    sentiment: "bullish",
    likes: 18,
    likedBy: [],
    createdAt: "2026-12-20T15:30:00.000Z",
  },
  {
    id: "seed-c-2",
    assetId: "reliance",
    userId: "seed-3",
    userName: "Rohan Sharma",
    userHandle: "rohan_nse",
    avatarColor: "#2563eb",
    content:
      "Jio ARPU + retail margin expansion should reflect nicely in upcoming quarterly numbers.",
    sentiment: "bullish",
    likes: 14,
    likedBy: [],
    createdAt: "2026-12-20T14:15:00.000Z",
  },
  {
    id: "seed-c-3",
    assetId: "nvda",
    userId: "seed-4",
    userName: "Dev Patel",
    userHandle: "dev_quant",
    avatarColor: "#16a34a",
    content:
      "Data center AI demand continues to outpace supply across hyperscalers.",
    sentiment: "bullish",
    likes: 23,
    likedBy: [],
    createdAt: "2026-12-20T13:00:00.000Z",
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
  signUpWithEmail: (input: {
    name: string;
    handle: string;
    email: string;
    password: string;
    bio: string;
  }) => Promise<void>;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  signInDemo: () => Promise<void>;
  updateProfile: (updates: Partial<UserProfile>) => Promise<void>;
  signOut: () => Promise<void>;
  toggleWatchlist: (assetId: string) => Promise<void>;
  comments: AssetComment[];
  getCommentsForAsset: (assetId: string) => AssetComment[];
  addComment: (
    assetId: string,
    content: string,
    sentiment: Sentiment
  ) => Promise<void>;
  toggleLikeComment: (commentId: string) => Promise<void>;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

function toFirestoreUser(p: UserProfile) {
  return {
    id: p.id,
    name: p.name.slice(0, 100),
    handle: p.handle.toLowerCase().replace(/[^a-z0-9_]/g, "").slice(0, 30) || "investor",
    bio: p.bio.slice(0, 500),
    avatarColor: p.avatarColor,
    joinedAt: p.joinedAt,
    watchlist: p.watchlist.slice(0, 100),
  };
}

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

  // Listen to Firebase Auth state and load user profile from Firestore
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      if (!fbUser) {
        setUser(null);
        return;
      }
      try {
        const snap = await getDoc(doc(db, "users", fbUser.uid));
        if (snap.exists()) {
          setUser({
            ...(snap.data() as UserProfile),
            email: fbUser.email || "demo@finpulse.in",
          });
        } else {
          const fallbackProfile: UserProfile = {
            id: fbUser.uid,
            name: fbUser.displayName || "FinPulse Investor",
            handle: "investor_" + fbUser.uid.slice(0, 5).toLowerCase(),
            email: fbUser.email || "demo@finpulse.in",
            bio: "Tracking Indian & Global Equities and Crypto.",
            avatarColor: AVATAR_COLORS[0],
            joinedAt: new Date().toISOString(),
            watchlist: ["bitcoin", "reliance", "nvda"],
          };
          await setDoc(doc(db, "users", fbUser.uid), toFirestoreUser(fallbackProfile));
          setUser(fallbackProfile);
        }
      } catch {
        // ignore if offline
      }
    });
    return () => unsub();
  }, []);

  // Real-time Firestore listener for comments across all devices
  useEffect(() => {
    try {
      const q = query(
        collection(db, "comments"),
        orderBy("createdAt", "desc")
      );
      const unsub = onSnapshot(
        q,
        (snapshot) => {
          const remote: AssetComment[] = snapshot.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<AssetComment, "id">),
          }));
          if (remote.length > 0) {
            setComments([...remote, ...SEED_COMMENTS]);
          } else {
            setComments(SEED_COMMENTS);
          }
        },
        () => {
          // Keep seed comments if Firestore rules/network fail
        }
      );
      return () => unsub();
    } catch {
      return;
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

  const signUpWithEmail = async (input: {
    name: string;
    handle: string;
    email: string;
    password: string;
    bio: string;
  }) => {
    const cred = await createUserWithEmailAndPassword(
      auth,
      input.email.trim(),
      input.password
    );
    const cleanHandle = input.handle
      .trim()
      .toLowerCase()
      .replace(/^@/, "")
      .replace(/[^a-z0-9_]/g, "");
    const color =
      AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)];
    const profile: UserProfile = {
      id: cred.user.uid,
      name: input.name.trim(),
      handle: cleanHandle || "investor",
      email: input.email.trim(),
      bio: input.bio.trim() || "Retail investor tracking equities & crypto.",
      avatarColor: color,
      joinedAt: new Date().toISOString(),
      watchlist: ["bitcoin", "reliance", "nvda"],
    };
    await setDoc(doc(db, "users", cred.user.uid), toFirestoreUser(profile));
    setUser(profile);
    setAuthModalOpen(false);
  };

  const signInWithEmail = async (email: string, password: string) => {
    await signInWithEmailAndPassword(auth, email.trim(), password);
    setAuthModalOpen(false);
  };

  const signInDemo = async () => {
    const cred = await signInAnonymously(auth);
    const profile: UserProfile = {
      id: cred.user.uid,
      name: "Vikram Aditya",
      handle: "vikram_markets",
      email: "vikram@finpulse.in",
      bio: "Tracking Nifty 50, US Tech & Bitcoin cycles.",
      avatarColor: "#2563eb",
      joinedAt: new Date().toISOString(),
      watchlist: ["bitcoin", "reliance", "nvda"],
    };
    await setDoc(doc(db, "users", cred.user.uid), toFirestoreUser(profile));
    setUser(profile);
    setAuthModalOpen(false);
  };

  const updateProfile = async (updates: Partial<UserProfile>) => {
    if (!user) return;
    const next = { ...user, ...updates };
    setUser(next);
    await updateDoc(doc(db, "users", user.id), updates);
  };

  const signOut = async () => {
    await fbSignOut(auth);
    setUser(null);
  };

  const toggleWatchlist = async (assetId: string) => {
    if (!user) {
      setAuthModalOpen(true);
      return;
    }
    const exists = user.watchlist.includes(assetId);
    const watchlist = exists
      ? user.watchlist.filter((id) => id !== assetId)
      : [...user.watchlist, assetId];
    setUser({ ...user, watchlist });
    await updateDoc(doc(db, "users", user.id), { watchlist });
  };

  const getCommentsForAsset = (assetId: string) =>
    comments
      .filter((c) => c.assetId === assetId)
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );

  const addComment = async (
    assetId: string,
    content: string,
    sentiment: Sentiment
  ) => {
    if (!user) {
      setAuthModalOpen(true);
      return;
    }
    const payload: Omit<AssetComment, "id"> = {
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
    await addDoc(collection(db, "comments"), payload);
  };

  const toggleLikeComment = async (commentId: string) => {
    if (!user) {
      setAuthModalOpen(true);
      return;
    }
    if (commentId.startsWith("seed-")) {
      setComments((prev) =>
        prev.map((c) => {
          if (c.id !== commentId) return c;
          const already = c.likedBy.includes(user.id);
          return {
            ...c,
            likes: already ? Math.max(0, c.likes - 1) : c.likes + 1,
            likedBy: already
              ? c.likedBy.filter((id) => id !== user.id)
              : [...c.likedBy, user.id],
          };
        })
      );
      return;
    }

    const target = comments.find((c) => c.id === commentId);
    if (!target) return;
    const already = target.likedBy.includes(user.id);
    const nextLikes = already ? Math.max(0, target.likes - 1) : target.likes + 1;
    const nextLikedBy = already
      ? target.likedBy.filter((id) => id !== user.id)
      : [...target.likedBy, user.id];

    await updateDoc(doc(db, "comments", commentId), {
      likes: nextLikes,
      likedBy: nextLikedBy,
    });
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
        signUpWithEmail,
        signInWithEmail,
        signInDemo,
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

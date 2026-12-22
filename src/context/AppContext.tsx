"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import {
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut as fbSignOut,
} from "firebase/auth";
import {
  addDoc,
  collection,
  deleteDoc,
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
  DisplayCurrency,
  NewsItem,
  Sentiment,
  UserProfile,
} from "@/types/market";
import { DEFAULT_FX_RATES, formatMoney } from "@/lib/currency";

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
    createdAt: "2026-12-20T16:10:00.000Z",
  },
  {
    id: "seed-c-2",
    assetId: "bitcoin",
    userId: "seed-2",
    userName: "Priya Nair",
    userHandle: "priya_macro",
    avatarColor: "#7c3aed",
    content:
      "Funding rates look slightly heated on perpetuals; expecting a healthy pullback before next leg up.",
    sentiment: "neutral",
    likes: 9,
    likedBy: [],
    createdAt: "2026-12-20T15:20:00.000Z",
  },
  {
    id: "seed-c-3",
    assetId: "bitcoin",
    userId: "seed-6",
    userName: "Kabir Singh",
    userHandle: "kabir_crypto",
    avatarColor: "#0891b2",
    content:
      "Long-term holders are not selling at all. Exchange reserves are at multi-year lows.",
    sentiment: "bullish",
    likes: 27,
    likedBy: [],
    createdAt: "2026-12-20T14:05:00.000Z",
  },
  {
    id: "seed-c-4",
    assetId: "ethereum",
    userId: "seed-13",
    userName: "Siddharth Roy",
    userHandle: "sid_web3",
    avatarColor: "#6366f1",
    content:
      "L2 rollup activity and staking yields keep ETH fundamentals solid for Q1.",
    sentiment: "bullish",
    likes: 15,
    likedBy: [],
    createdAt: "2026-12-20T15:45:00.000Z",
  },
  {
    id: "seed-c-5",
    assetId: "solana",
    userId: "seed-11",
    userName: "Ishaan Rao",
    userHandle: "ishaan_ai",
    avatarColor: "#14b8a6",
    content:
      "DEX volumes on Solana have been outpacing expectations all week. Momentum looks strong.",
    sentiment: "bullish",
    likes: 21,
    likedBy: [],
    createdAt: "2026-12-20T15:10:00.000Z",
  },
  {
    id: "seed-c-6",
    assetId: "ripple",
    userId: "seed-8",
    userName: "Arjun Kapoor",
    userHandle: "arjun_swing",
    avatarColor: "#0ea5e9",
    content:
      "Cross-border settlement partnerships are picking up, but watching $2.15 support closely.",
    sentiment: "neutral",
    likes: 11,
    likedBy: [],
    createdAt: "2026-12-20T13:50:00.000Z",
  },
  {
    id: "seed-c-7",
    assetId: "reliance",
    userId: "seed-3",
    userName: "Rohan Sharma",
    userHandle: "rohan_nse",
    avatarColor: "#2563eb",
    content:
      "Jio ARPU + retail margin expansion should reflect nicely in upcoming quarterly numbers.",
    sentiment: "bullish",
    likes: 24,
    likedBy: [],
    createdAt: "2026-12-20T14:15:00.000Z",
  },
  {
    id: "seed-c-8",
    assetId: "reliance",
    userId: "seed-7",
    userName: "Sneha Iyer",
    userHandle: "sneha_value",
    avatarColor: "#059669",
    content:
      "Accumulating on dips for a 2-year horizon. New energy vertical will be the next big trigger.",
    sentiment: "bullish",
    likes: 16,
    likedBy: [],
    createdAt: "2026-12-20T12:30:00.000Z",
  },
  {
    id: "seed-c-9",
    assetId: "tcs",
    userId: "seed-5",
    userName: "Ananya Verma",
    userHandle: "ananya_fin",
    avatarColor: "#4338ca",
    content:
      "US BFSI deal pipeline is recovering slowly; dividend yield makes it a steady defensive hold.",
    sentiment: "neutral",
    likes: 12,
    likedBy: [],
    createdAt: "2026-12-20T14:40:00.000Z",
  },
  {
    id: "seed-c-10",
    assetId: "hdfcbank",
    userId: "seed-12",
    userName: "Nisha Verma",
    userHandle: "nisha_wealth",
    avatarColor: "#0f766e",
    content:
      "Deposit growth outpacing credit growth now—NIM expansion could surprise positively.",
    sentiment: "bullish",
    likes: 19,
    likedBy: [],
    createdAt: "2026-12-20T13:20:00.000Z",
  },
  {
    id: "seed-c-11",
    assetId: "infy",
    userId: "seed-14",
    userName: "Kavya Menon",
    userHandle: "kavya_bse",
    avatarColor: "#0284c7",
    content:
      "AI-led modernization deals are helping Infosys win large European contracts.",
    sentiment: "bullish",
    likes: 13,
    likedBy: [],
    createdAt: "2026-12-20T11:45:00.000Z",
  },
  {
    id: "seed-c-12",
    assetId: "nvda",
    userId: "seed-4",
    userName: "Dev Patel",
    userHandle: "dev_quant",
    avatarColor: "#16a34a",
    content:
      "Data center AI demand continues to outpace supply across hyperscalers.",
    sentiment: "bullish",
    likes: 31,
    likedBy: [],
    createdAt: "2026-12-20T15:00:00.000Z",
  },
  {
    id: "seed-c-13",
    assetId: "tsla",
    userId: "seed-10",
    userName: "Vivek Gupta",
    userHandle: "vivek_fno",
    avatarColor: "#dc2626",
    content:
      "Valuation is stretched after the recent rally—taking partial profits near resistance.",
    sentiment: "bearish",
    likes: 17,
    likedBy: [],
    createdAt: "2026-12-20T14:55:00.000Z",
  },
  {
    id: "seed-c-14",
    assetId: "aapl",
    userId: "seed-9",
    userName: "Meera Joshi",
    userHandle: "meera_etf",
    avatarColor: "#334155",
    content:
      "Services revenue margin + steady buybacks keep Apple as a core portfolio anchor.",
    sentiment: "bullish",
    likes: 14,
    likedBy: [],
    createdAt: "2026-12-20T12:10:00.000Z",
  },
  {
    id: "seed-c-15",
    assetId: "nifty-50",
    userId: "seed-3",
    userName: "Rohan Sharma",
    userHandle: "rohan_nse",
    avatarColor: "#2563eb",
    content:
      "DII inflows are absorbing FII selling nicely. Expecting consolidation with positive bias.",
    sentiment: "bullish",
    likes: 22,
    likedBy: [],
    createdAt: "2026-12-20T15:35:00.000Z",
  },
  {
    id: "seed-c-16",
    assetId: "sensex",
    userId: "seed-12",
    userName: "Nisha Verma",
    userHandle: "nisha_wealth",
    avatarColor: "#0f766e",
    content:
      "Large-cap private banks and IT are providing strong floor support to Sensex.",
    sentiment: "bullish",
    likes: 10,
    likedBy: [],
    createdAt: "2026-12-20T13:10:00.000Z",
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
  displayCurrency: DisplayCurrency;
  setDisplayCurrency: (curr: DisplayCurrency) => void;
  fxRates: Record<string, number>;
  formatPrice: (price: number, nativeCurrency: Asset["currency"]) => string;
  newsCountry: string;
  newsLanguage: string;
  newsLoading: boolean;
  setNewsRegion: (country: string, language: string) => Promise<void>;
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
  signInWithGoogle: () => Promise<void>;
  checkHandleAvailable: (handle: string) => Promise<boolean>;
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

const LOCAL_USER_KEY = "finpulse_active_user_v2";
const LOCAL_ACCOUNTS_KEY = "finpulse_accounts_v2";
const LOCAL_COMMENTS_KEY = "finpulse_comments_v2";
const LOCAL_CURRENCY_KEY = "finpulse_currency_v1";
const LOCAL_NEWS_REGION_KEY = "finpulse_news_region_v1";

function loadLocalAccounts(): Array<UserProfile & { password: string }> {
  try {
    const raw = localStorage.getItem(LOCAL_ACCOUNTS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveLocalUser(profile: UserProfile | null) {
  try {
    if (profile) {
      localStorage.setItem(LOCAL_USER_KEY, JSON.stringify(profile));
    } else {
      localStorage.removeItem(LOCAL_USER_KEY);
    }
  } catch {
    // ignore
  }
}

function normalizeHandle(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/^@/, "")
    .replace(/[^a-z0-9_]/g, "")
    .slice(0, 30);
}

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

  const [displayCurrency, setDisplayCurrencyState] =
    useState<DisplayCurrency>("NATIVE");
  const [fxRates, setFxRates] =
    useState<Record<string, number>>(DEFAULT_FX_RATES);
  const [newsCountry, setNewsCountry] = useState("IN");
  const [newsLanguage, setNewsLanguage] = useState("en");
  const [newsLoading, setNewsLoading] = useState(false);

  const [user, setUser] = useState<UserProfile | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [comments, setComments] = useState<AssetComment[]>(SEED_COMMENTS);

  // Hydrate local user, preferences & comments on mount
  useEffect(() => {
    try {
      const savedCurr = localStorage.getItem(LOCAL_CURRENCY_KEY);
      if (savedCurr) {
        setDisplayCurrencyState(savedCurr as DisplayCurrency);
      }
      const savedRegion = localStorage.getItem(LOCAL_NEWS_REGION_KEY);
      if (savedRegion) {
        const parsed = JSON.parse(savedRegion) as {
          country?: string;
          language?: string;
        };
        if (parsed.country) setNewsCountry(parsed.country);
        if (parsed.language) setNewsLanguage(parsed.language);
      }
      const savedUser = localStorage.getItem(LOCAL_USER_KEY);
      if (savedUser) {
        setUser(JSON.parse(savedUser));
      }
      const savedComments = localStorage.getItem(LOCAL_COMMENTS_KEY);
      if (savedComments) {
        const parsed = JSON.parse(savedComments) as AssetComment[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          setComments((prev) => {
            const ids = new Set(prev.map((c) => c.id));
            return [...parsed.filter((c) => !ids.has(c.id)), ...prev];
          });
        }
      }
    } catch {
      // ignore
    }
  }, []);

  // Listen to Firebase Auth state and load user profile from Firestore
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      if (!fbUser) {
        return;
      }
      try {
        const snap = await getDoc(doc(db, "users", fbUser.uid));
        if (snap.exists()) {
          const loaded = {
            ...(snap.data() as UserProfile),
            email: fbUser.email || "demo@finpulse.in",
          };
          setUser(loaded);
          saveLocalUser(loaded);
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
          saveLocalUser(fallbackProfile);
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

  const setDisplayCurrency = useCallback((curr: DisplayCurrency) => {
    setDisplayCurrencyState(curr);
    try {
      localStorage.setItem(LOCAL_CURRENCY_KEY, curr);
    } catch {
      // ignore
    }
  }, []);

  const formatPrice = useCallback(
    (price: number, nativeCurrency: Asset["currency"]) => {
      return formatMoney(price, nativeCurrency, displayCurrency, fxRates);
    },
    [displayCurrency, fxRates]
  );

  const fetchNewsForRegion = useCallback(
    async (country: string, lang: string) => {
      setNewsLoading(true);
      try {
        const newsRes = await fetch(
          `/api/news?country=${encodeURIComponent(
            country
          )}&lang=${encodeURIComponent(lang)}`
        );
        if (newsRes.ok) {
          const nData = await newsRes.json();
          if (Array.isArray(nData.news) && nData.news.length > 0) {
            setNews(nData.news);
          }
          setLiveFeeds((prev) => ({ ...prev, news: Boolean(nData.live) }));
        }
      } catch {
        // ignore
      } finally {
        setNewsLoading(false);
      }
    },
    []
  );

  const setNewsRegion = useCallback(
    async (country: string, language: string) => {
      setNewsCountry(country);
      setNewsLanguage(language);
      try {
        localStorage.setItem(
          LOCAL_NEWS_REGION_KEY,
          JSON.stringify({ country, language })
        );
      } catch {
        // ignore
      }
      await fetchNewsForRegion(country, language);
    },
    [fetchNewsForRegion]
  );

  const refreshAll = useCallback(async () => {
    setIsRefreshing(true);
    try {
      const [mktRes, newsRes] = await Promise.all([
        fetch("/api/markets"),
        fetch(
          `/api/news?country=${encodeURIComponent(
            newsCountry
          )}&lang=${encodeURIComponent(newsLanguage)}`
        ),
      ]);
      if (mktRes.ok) {
        const mkt = await mktRes.json();
        if (Array.isArray(mkt.indices)) setIndices(mkt.indices);
        if (Array.isArray(mkt.stocks)) setStocks(mkt.stocks);
        if (Array.isArray(mkt.crypto)) setCrypto(mkt.crypto);
        if (mkt.fxRates) setFxRates(mkt.fxRates);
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
  }, [newsCountry, newsLanguage]);

  useEffect(() => {
    refreshAll();
    const interval = setInterval(refreshAll, 60000);
    return () => clearInterval(interval);
  }, [refreshAll]);

  const checkHandleAvailable = async (rawHandle: string): Promise<boolean> => {
    const clean = normalizeHandle(rawHandle);
    if (clean.length < 3) return false;
    if (user && user.handle === clean) return true;

    const localAccounts = loadLocalAccounts();
    if (localAccounts.some((a) => a.handle === clean && a.id !== user?.id)) {
      return false;
    }

    try {
      const snap = await getDoc(doc(db, "handles", clean));
      if (!snap.exists()) return true;
      const data = snap.data() as { uid?: string };
      return Boolean(user && data.uid === user.id);
    } catch {
      return true;
    }
  };

  const signUpWithEmail = async (input: {
    name: string;
    handle: string;
    email: string;
    password: string;
    bio: string;
  }) => {
    const cleanHandle = normalizeHandle(input.handle || input.name);
    if (cleanHandle.length < 3) {
      throw new Error(
        "Username must be at least 3 characters (letters, numbers, _)."
      );
    }
    const available = await checkHandleAvailable(cleanHandle);
    if (!available) {
      throw new Error(
        `Username @${cleanHandle} is already taken. Please choose another.`
      );
    }

    const color =
      AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)];

    const baseProfile: UserProfile = {
      id: `local-${Date.now()}`,
      name: input.name.trim(),
      handle: cleanHandle,
      email: input.email.trim().toLowerCase(),
      bio: input.bio.trim() || "Retail investor tracking equities & crypto.",
      avatarColor: color,
      joinedAt: new Date().toISOString(),
      watchlist: ["bitcoin", "reliance", "nvda"],
    };

    try {
      const cred = await createUserWithEmailAndPassword(
        auth,
        input.email.trim(),
        input.password
      );
      const profile = { ...baseProfile, id: cred.user.uid };
      await setDoc(doc(db, "handles", cleanHandle), {
        uid: cred.user.uid,
        createdAt: new Date().toISOString(),
      });
      await setDoc(doc(db, "users", cred.user.uid), toFirestoreUser(profile));
      setUser(profile);
      saveLocalUser(profile);
      setAuthModalOpen(false);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "";
      if (
        msg.includes("configuration-not-found") ||
        msg.includes("operation-not-allowed")
      ) {
        const accounts = loadLocalAccounts();
        if (accounts.some((a) => a.email === baseProfile.email)) {
          throw new Error("Account with this email already exists. Please Sign In.");
        }
        accounts.push({ ...baseProfile, password: input.password });
        localStorage.setItem(LOCAL_ACCOUNTS_KEY, JSON.stringify(accounts));
        setUser(baseProfile);
        saveLocalUser(baseProfile);
        setAuthModalOpen(false);
        return;
      }
      throw err;
    }
  };

  const signInWithEmail = async (email: string, password: string) => {
    const normalizedEmail = email.trim().toLowerCase();
    try {
      await signInWithEmailAndPassword(auth, normalizedEmail, password);
      setAuthModalOpen(false);
    } catch (err: unknown) {
      const accounts = loadLocalAccounts();
      const matched = accounts.find(
        (a) => a.email === normalizedEmail && a.password === password
      );
      if (matched) {
        const { password: _pwd, ...profile } = matched;
        void _pwd;
        setUser(profile);
        saveLocalUser(profile);
        setAuthModalOpen(false);
        return;
      }
      const msg = err instanceof Error ? err.message : "";
      if (
        msg.includes("configuration-not-found") ||
        msg.includes("operation-not-allowed")
      ) {
        throw new Error("Invalid email or password. Or click '1-Click Demo Investor Login' above.");
      }
      throw err;
    }
  };

  const signInWithGoogle = async () => {
    const provider = new GoogleAuthProvider();
    const cred = await signInWithPopup(auth, provider);
    const displayName = cred.user.displayName || "FinPulse Investor";
    const cleanHandle =
      displayName
        .toLowerCase()
        .replace(/[^a-z0-9_]/g, "")
        .slice(0, 20) || "investor";
    const fallbackProfile: UserProfile = {
      id: cred.user.uid,
      name: displayName,
      handle: `${cleanHandle}_${cred.user.uid.slice(0, 4).toLowerCase()}`,
      email: cred.user.email || "",
      bio: "Tracking Indian & Global Equities and Crypto.",
      avatarColor:
        AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)],
      joinedAt: new Date().toISOString(),
      watchlist: ["bitcoin", "reliance", "nvda"],
    };

    try {
      await cred.user.getIdToken(true);
      const snap = await getDoc(doc(db, "users", cred.user.uid));
      if (snap.exists()) {
        const loaded = {
          ...(snap.data() as UserProfile),
          email: cred.user.email || "",
        };
        setUser(loaded);
        saveLocalUser(loaded);
      } else {
        await setDoc(
          doc(db, "users", cred.user.uid),
          toFirestoreUser(fallbackProfile)
        );
        setUser(fallbackProfile);
        saveLocalUser(fallbackProfile);
      }
    } catch {
      // Even if Firestore write fails, keep the authenticated Google user signed in
      setUser(fallbackProfile);
      saveLocalUser(fallbackProfile);
    }
    setAuthModalOpen(false);
  };

  const updateProfile = async (updates: Partial<UserProfile>) => {
    if (!user) return;
    let nextHandle = user.handle;
    if (updates.handle !== undefined) {
      nextHandle = normalizeHandle(updates.handle);
      if (nextHandle.length < 3) {
        throw new Error(
          "Username must be at least 3 characters (letters, numbers, _)."
        );
      }
      if (nextHandle !== user.handle) {
        const available = await checkHandleAvailable(nextHandle);
        if (!available) {
          throw new Error(
            `Username @${nextHandle} is already taken. Please choose another.`
          );
        }
      }
    }

    const cleanUpdates: Partial<UserProfile> = {
      ...updates,
      ...(updates.handle !== undefined ? { handle: nextHandle } : {}),
    };
    const next = { ...user, ...cleanUpdates };

    if (!user.id.startsWith("local-") && !user.id.startsWith("demo-")) {
      if (nextHandle !== user.handle) {
        await setDoc(doc(db, "handles", nextHandle), {
          uid: user.id,
          createdAt: new Date().toISOString(),
        });
        try {
          await deleteDoc(doc(db, "handles", user.handle));
        } catch {
          // old handle may not have been registered
        }
      }
      const { email: _e, ...firestoreUpdates } = cleanUpdates;
      void _e;
      await updateDoc(doc(db, "users", user.id), firestoreUpdates);
    } else {
      const accounts = loadLocalAccounts();
      const updatedAccounts = accounts.map((a) =>
        a.id === user.id ? { ...a, ...cleanUpdates } : a
      );
      localStorage.setItem(LOCAL_ACCOUNTS_KEY, JSON.stringify(updatedAccounts));
    }

    setUser(next);
    saveLocalUser(next);
  };

  const signOut = async () => {
    saveLocalUser(null);
    setUser(null);
    try {
      await fbSignOut(auth);
    } catch {
      // ignore
    }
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
    const next = { ...user, watchlist };
    setUser(next);
    saveLocalUser(next);
    if (!user.id.startsWith("local-") && !user.id.startsWith("demo-")) {
      try {
        await updateDoc(doc(db, "users", user.id), { watchlist });
      } catch {
        // ignore
      }
    }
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
    if (user.id.startsWith("demo-") || user.id.startsWith("local-")) {
      const localItem: AssetComment = { id: `local-${Date.now()}`, ...payload };
      setComments((prev) => {
        const next = [localItem, ...prev];
        try {
          localStorage.setItem(
            LOCAL_COMMENTS_KEY,
            JSON.stringify(next.filter((c) => c.id.startsWith("local-")))
          );
        } catch {
          // ignore
        }
        return next;
      });
      return;
    }
    try {
      await addDoc(collection(db, "comments"), payload);
    } catch {
      setComments((prev) => [{ id: `local-${Date.now()}`, ...payload }, ...prev]);
    }
  };

  const toggleLikeComment = async (commentId: string) => {
    if (!user) {
      setAuthModalOpen(true);
      return;
    }
    if (commentId.startsWith("seed-") || commentId.startsWith("local-")) {
      setComments((prev) => {
        const next = prev.map((c) => {
          if (c.id !== commentId) return c;
          const already = c.likedBy.includes(user.id);
          return {
            ...c,
            likes: already ? Math.max(0, c.likes - 1) : c.likes + 1,
            likedBy: already
              ? c.likedBy.filter((id) => id !== user.id)
              : [...c.likedBy, user.id],
          };
        });
        try {
          localStorage.setItem(
            LOCAL_COMMENTS_KEY,
            JSON.stringify(next.filter((c) => c.id.startsWith("local-")))
          );
        } catch {
          // ignore
        }
        return next;
      });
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
        displayCurrency,
        setDisplayCurrency,
        fxRates,
        formatPrice,
        newsCountry,
        newsLanguage,
        newsLoading,
        setNewsRegion,
        user,
        authModalOpen,
        setAuthModalOpen,
        signUpWithEmail,
        signInWithEmail,
        signInWithGoogle,
        checkHandleAvailable,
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

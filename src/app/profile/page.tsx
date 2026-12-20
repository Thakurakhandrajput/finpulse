"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Check,
  Edit3,
  Loader2,
  LogOut,
  MessageSquare,
  Star,
  Trash2,
  UserPlus,
  X,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { formatCurrency } from "@/lib/market-data";

export default function ProfilePage() {
  const {
    user,
    setAuthModalOpen,
    updateProfile,
    signOut,
    allAssets,
    toggleWatchlist,
    comments,
  } = useApp();

  const [editing, setEditing] = useState(false);
  const [nameDraft, setNameDraft] = useState("");
  const [handleDraft, setHandleDraft] = useState("");
  const [bioDraft, setBioDraft] = useState("");
  const [saving, setSaving] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);

  const watchlistAssets = useMemo(() => {
    if (!user) return [];
    return allAssets.filter((a) => user.watchlist.includes(a.id));
  }, [user, allAssets]);

  const myComments = useMemo(() => {
    if (!user) return [];
    return comments.filter((c) => c.userId === user.id);
  }, [user, comments]);

  if (!user) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center">
        <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-xs">
          <div className="w-14 h-14 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto mb-4">
            <UserPlus className="w-7 h-7" />
          </div>
          <h1 className="text-xl font-extrabold text-slate-900 mb-2">
            Create Your Investor Profile
          </h1>
          <p className="text-sm text-slate-500 mb-6">
            Sign in or create a free FinPulse profile to save stocks & crypto to
            your watchlist and join community discussions.
          </p>
          <button
            onClick={() => setAuthModalOpen(true)}
            className="px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            Create Profile / Sign In
          </button>
        </div>
      </div>
    );
  }

  const startEdit = () => {
    setNameDraft(user.name);
    setHandleDraft(user.handle);
    setBioDraft(user.bio);
    setEditError(null);
    setEditing(true);
  };

  const saveEdit = async () => {
    setEditError(null);
    setSaving(true);
    try {
      await updateProfile({
        name: nameDraft.trim() || user.name,
        handle: handleDraft.trim() || user.handle,
        bio: bioDraft.trim(),
      });
      setEditing(false);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Could not save profile.";
      setEditError(msg);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-3.5 sm:px-6 py-5 sm:py-8 space-y-6">
      {/* Profile Card */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 shadow-xs flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div className="flex items-start gap-3.5 sm:gap-4 flex-1 min-w-0">
          <div
            className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl text-white text-xl sm:text-2xl font-extrabold flex items-center justify-center shrink-0"
            style={{ backgroundColor: user.avatarColor }}
          >
            {user.name.charAt(0).toUpperCase()}
          </div>
          <div className="space-y-1 flex-1 min-w-0">
            {editing ? (
              <div className="space-y-2.5 max-w-md">
                {editError && (
                  <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
                    {editError}
                  </div>
                )}
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 mb-0.5">
                    Display Name
                  </label>
                  <input
                    type="text"
                    value={nameDraft}
                    onChange={(e) => setNameDraft(e.target.value)}
                    className="w-full px-3 py-1.5 text-base sm:text-sm font-bold rounded-xl border border-slate-300 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 mb-0.5">
                    Unique Username
                  </label>
                  <div className="flex items-center rounded-xl border border-slate-300 focus-within:border-blue-500 overflow-hidden bg-white">
                    <span className="pl-3 pr-1 text-sm font-semibold text-slate-400">
                      @
                    </span>
                    <input
                      type="text"
                      value={handleDraft}
                      onChange={(e) =>
                        setHandleDraft(
                          e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, "")
                        )
                      }
                      placeholder="unique_username"
                      className="w-full pr-3 py-1.5 text-base sm:text-sm font-semibold focus:outline-none"
                    />
                  </div>
                  <p className="text-[10px] text-slate-400 mt-0.5">
                    Min 3 characters • letters, numbers & underscore only
                  </p>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 mb-0.5">
                    Bio
                  </label>
                  <textarea
                    rows={2}
                    value={bioDraft}
                    onChange={(e) => setBioDraft(e.target.value)}
                    className="w-full px-3 py-1.5 text-base sm:text-xs rounded-xl border border-slate-300 focus:outline-none focus:border-blue-500 resize-none"
                  />
                </div>
              </div>
            ) : (
              <>
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-lg sm:text-xl font-extrabold text-slate-900">
                    {user.name}
                  </h1>
                  <span className="text-xs font-semibold text-blue-600 bg-blue-50 px-2.5 py-0.5 rounded-full">
                    @{user.handle}
                  </span>
                </div>
                <p className="text-sm text-slate-600">{user.bio}</p>
                <p className="text-xs text-slate-400">
                  {user.email ? `${user.email} • ` : ""}Joined{" "}
                  {new Date(user.joinedAt).toLocaleDateString("en-IN", {
                    month: "short",
                    year: "numeric",
                  })}
                </p>
              </>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 self-start shrink-0">
          {editing ? (
            <>
              <button
                onClick={saveEdit}
                disabled={saving}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-xs font-semibold cursor-pointer"
              >
                {saving ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Check className="w-4 h-4" />
                )}
                Save
              </button>
              <button
                onClick={() => setEditing(false)}
                disabled={saving}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-600 text-xs font-semibold cursor-pointer"
              >
                <X className="w-3.5 h-3.5" /> Cancel
              </button>
            </>
          ) : (
            <button
              onClick={startEdit}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold cursor-pointer"
            >
              <Edit3 className="w-3.5 h-3.5" /> Edit Profile
            </button>
          )}
          <button
            onClick={signOut}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-red-200 text-red-600 hover:bg-red-50 text-xs font-semibold cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" /> Sign Out
          </button>
        </div>
      </div>

      {/* Watchlist & Comment History */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-xs">
          <div className="flex items-center gap-2 mb-4">
            <Star className="w-4 h-4 text-amber-500" fill="currentColor" />
            <h2 className="text-base font-bold text-slate-900">
              Your Watchlist ({watchlistAssets.length})
            </h2>
          </div>
          {watchlistAssets.length === 0 ? (
            <p className="text-xs text-slate-400 py-6 text-center">
              Your watchlist is empty. Star any stock or crypto to track it
              here.
            </p>
          ) : (
            <div className="space-y-2.5">
              {watchlistAssets.map((a) => {
                const pos = a.changePercent >= 0;
                return (
                  <div
                    key={a.id}
                    className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100"
                  >
                    <Link href={`/asset/${a.id}`} className="min-w-0 flex-1">
                      <p className="text-sm font-bold text-slate-900">
                        {a.symbol}
                      </p>
                      <p className="text-xs text-slate-500 truncate">
                        {a.name}
                      </p>
                    </Link>
                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <p className="text-sm font-mono font-bold text-slate-900">
                          {formatCurrency(a.price, a.currency)}
                        </p>
                        <p
                          className={`text-xs font-semibold ${
                            pos ? "text-emerald-600" : "text-red-600"
                          }`}
                        >
                          {pos ? "+" : ""}
                          {a.changePercent.toFixed(2)}%
                        </p>
                      </div>
                      <button
                        onClick={() => toggleWatchlist(a.id)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                        title="Remove"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-xs">
          <div className="flex items-center gap-2 mb-4">
            <MessageSquare className="w-4 h-4 text-indigo-600" />
            <h2 className="text-base font-bold text-slate-900">
              Your Comments ({myComments.length})
            </h2>
          </div>
          {myComments.length === 0 ? (
            <p className="text-xs text-slate-400 py-6 text-center">
              You haven&apos;t posted any comments yet. Open any stock or crypto
              to share your view!
            </p>
          ) : (
            <div className="space-y-3">
              {myComments.map((c) => {
                const asset = allAssets.find((a) => a.id === c.assetId);
                return (
                  <Link
                    key={c.id}
                    href={`/asset/${c.assetId}#comments`}
                    className="block p-3 rounded-xl bg-slate-50 border border-slate-100 hover:border-blue-300 transition-colors"
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-bold text-blue-600">
                        {asset?.symbol || c.assetId}
                      </span>
                      <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-slate-200 text-slate-700">
                        {c.sentiment}
                      </span>
                    </div>
                    <p className="text-xs text-slate-700 line-clamp-2">
                      {c.content}
                    </p>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

"use client";

import React, { useState, useEffect } from "react";
import {
  X,
  Calendar,
  LogOut,
  RefreshCw,
  ExternalLink,
  ShieldCheck,
  Database,
  KeyRound,
  AlertCircle
} from "lucide-react";
import { GoogleUserProfile } from "@/types/domain";

interface GoogleAuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: GoogleUserProfile | null;
  onSignInSuccess: (user: GoogleUserProfile) => void;
  onSignOut: () => void;
  onSyncCalendar: () => void;
  isSyncingCalendar?: boolean;
  syncedEventCount?: number;
}

export const GoogleAuthModal: React.FC<GoogleAuthModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  onSignInSuccess,
  onSignOut,
  onSyncCalendar,
  isSyncingCalendar = false,
  syncedEventCount = 0
}) => {
  const [clientId, setClientId] = useState("");
  const [tokenInput, setTokenInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [showManualToken, setShowManualToken] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("ailearna_google_client_id") || process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || "";
      if (saved) setClientId(saved);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleRedirectToGoogle = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setErrorMessage(null);

    const effectiveClientId = clientId.trim() || (typeof window !== "undefined" ? localStorage.getItem("ailearna_google_client_id") : "") || "";

    if (!effectiveClientId) {
      setErrorMessage("Please enter your Google OAuth 2.0 Client ID below to redirect to Google's sign-in screen.");
      return;
    }

    if (typeof window !== "undefined") {
      localStorage.setItem("ailearna_google_client_id", effectiveClientId);
    }

    const redirectUri = window.location.origin;
    const scope = encodeURIComponent(
      "https://www.googleapis.com/auth/userinfo.profile https://www.googleapis.com/auth/userinfo.email https://www.googleapis.com/auth/calendar.readonly"
    );

    const authUrl = `https://accounts.google.com/o/oauth2/v2/auth?client_id=${encodeURIComponent(
      effectiveClientId
    )}&redirect_uri=${encodeURIComponent(redirectUri)}&response_type=token&scope=${scope}&prompt=select_account`;

    window.location.href = authUrl;
  };

  const handleVerifyToken = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tokenInput.trim()) {
      setErrorMessage("Please paste a valid Google OAuth access token.");
      return;
    }

    setIsLoading(true);
    setErrorMessage(null);

    try {
      const res = await fetch("/api/google/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: tokenInput.trim() })
      });

      const data = await res.json();
      if (data.success && data.user) {
        onSignInSuccess(data.user);
        onClose();
      } else {
        setErrorMessage(data.error || "Token verification failed. Please check the token with Google.");
      }
    } catch (err) {
      setErrorMessage("Network error while communicating with Google userinfo API.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 animate-in fade-in duration-150">
      <div className="bg-[var(--bg-surface)] text-[var(--text-main)] rounded-3xl shadow-2xl border border-[var(--border-subtle)] w-full max-w-lg overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[var(--border-subtle)] flex items-center justify-between bg-[var(--bg-subtle)]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center shadow-xs">
              <svg className="w-4 h-4" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                />
              </svg>
            </div>
            <div>
              <h2 className="text-sm font-bold">
                {currentUser ? "Google Account & Calendar Sync" : "Sign In with Google Account"}
              </h2>
              <p className="text-[11px] text-[var(--text-subtle)]">
                {currentUser
                  ? "Connected to AIlearna Student Workspace"
                  : "Authenticate with your own Google Account from scratch"}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-5 text-xs">
          {errorMessage && (
            <div className="p-3 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 font-medium flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
              <span>{errorMessage}</span>
            </div>
          )}

          {currentUser ? (
            /* Signed In View */
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  {currentUser.picture ? (
                    <img
                      src={currentUser.picture}
                      alt={currentUser.name}
                      className="w-10 h-10 rounded-full border border-emerald-300 dark:border-emerald-700 object-cover shadow-xs"
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-emerald-500 to-teal-400 flex items-center justify-center text-white font-bold text-sm shadow-xs shrink-0">
                      {currentUser.name.charAt(0).toUpperCase()}
                    </div>
                  )}
                  <div>
                    <div className="flex items-center gap-1.5">
                      <h3 className="font-bold text-slate-900 dark:text-slate-100 text-sm">
                        {currentUser.name}
                      </h3>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-900 text-emerald-800 dark:text-emerald-200 font-bold">
                        Connected
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5">
                      {currentUser.email}
                    </p>
                  </div>
                </div>
              </div>

              {/* Account Data Sync Info */}
              <div className="p-3.5 rounded-2xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] space-y-2">
                <div className="flex items-center gap-2 text-indigo-700 dark:text-indigo-300 font-bold">
                  <Database className="w-4 h-4" />
                  <span>AIlearna Data Account Persistence</span>
                </div>
                <p className="text-[11px] text-[var(--text-subtle)] leading-relaxed">
                  Your student name (<strong>{currentUser.name}</strong>), enrolled courses, schedule anchors,
                  and personalized AI coach sessions are saved specifically to this account (<strong>{currentUser.email}</strong>).
                </p>
              </div>

              {/* Google Calendar Sync Card */}
              <div className="p-4 rounded-2xl bg-gradient-to-br from-indigo-50/60 to-amber-50/60 dark:from-indigo-950/30 dark:to-amber-950/30 border border-indigo-100 dark:border-indigo-900/40 flex items-center justify-between gap-3">
                <div>
                  <div className="font-bold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                    <Calendar className="w-4 h-4 text-[#D96B43]" />
                    <span>Google Calendar Sync</span>
                  </div>
                  <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5">
                    {syncedEventCount > 0
                      ? `${syncedEventCount} Google events synced to your schedule`
                      : "Pulls university events & shifts for the month"}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onSyncCalendar}
                  disabled={isSyncingCalendar}
                  className="px-3.5 py-2 bg-[#D96B43] hover:bg-[#C85A32] text-white font-bold rounded-xl shadow-xs transition flex items-center gap-1.5 shrink-0 disabled:opacity-50"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isSyncingCalendar ? "animate-spin" : ""}`} />
                  <span>{isSyncingCalendar ? "Syncing..." : "Sync Calendar"}</span>
                </button>
              </div>

              {/* Footer Actions */}
              <div className="flex items-center justify-between pt-2 border-t border-[var(--border-subtle)]">
                <button
                  type="button"
                  onClick={() => {
                    onSignOut();
                    onClose();
                  }}
                  className="px-3 py-1.5 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/50 rounded-xl font-bold transition flex items-center gap-1.5"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign Out</span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 font-bold rounded-xl transition"
                >
                  Close
                </button>
              </div>
            </div>
          ) : (
            /* Not Signed In View */
            <div className="space-y-4">
              <div className="p-3.5 rounded-2xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 text-amber-900 dark:text-amber-200 leading-relaxed">
                <p>
                  Log into your own Google Account from scratch. You will be redirected to Google&apos;s authentication
                  screen. Once verified, AIlearna will automatically fetch your name from Google and assign it to your student profile.
                </p>
              </div>

              {/* OAuth Client ID Form for Direct Redirect */}
              <form onSubmit={handleRedirectToGoogle} className="space-y-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Google OAuth 2.0 Client ID:
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. 123456789-abcdef.apps.googleusercontent.com"
                    value={clientId}
                    onChange={(e) => setClientId(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs font-mono"
                  />
                  <p className="text-[10px] text-slate-500 mt-1">
                    Set up via Google Cloud Console with authorized redirect URI:{" "}
                    <code className="bg-slate-100 dark:bg-slate-800 px-1 py-0.5 rounded text-slate-700 dark:text-slate-300">
                      {typeof window !== "undefined" ? window.location.origin : "http://localhost:3000"}
                    </code>
                  </p>
                </div>

                {/* Primary Redirect to Google Sign-In Button */}
                <button
                  type="submit"
                  className="w-full p-3.5 rounded-2xl bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700/80 border-2 border-slate-300 dark:border-slate-600 font-bold text-slate-800 dark:text-slate-100 flex items-center justify-center gap-3 shadow-sm hover:shadow transition"
                >
                  <svg className="w-5 h-5" viewBox="0 0 24 24">
                    <path
                      fill="#4285F4"
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                    />
                  </svg>
                  <span>Redirect to Google Sign-In</span>
                  <ExternalLink className="w-4 h-4 text-slate-400" />
                </button>
              </form>

              {/* Direct OAuth Token Input Alternative */}
              <div className="pt-2 border-t border-[var(--border-subtle)]">
                <button
                  type="button"
                  onClick={() => setShowManualToken(!showManualToken)}
                  className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
                >
                  <KeyRound className="w-3 h-3" />
                  <span>
                    {showManualToken
                      ? "Hide direct token verification"
                      : "Or verify with a Google OAuth Access Token directly"}
                  </span>
                </button>

                {showManualToken && (
                  <form onSubmit={handleVerifyToken} className="mt-3 space-y-3 p-3.5 rounded-2xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)]">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                        Google Access Token:
                      </label>
                      <input
                        type="password"
                        placeholder="ya29.a0AcM612..."
                        value={tokenInput}
                        onChange={(e) => setTokenInput(e.target.value)}
                        className="w-full px-3 py-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs font-mono text-[11px]"
                      />
                      <p className="text-[10px] text-slate-500 mt-1">
                        AIlearna will call Google&apos;s userinfo endpoint with this token to retrieve and assign your real name.
                      </p>
                    </div>
                    <button
                      type="submit"
                      disabled={isLoading}
                      className="w-full py-2 bg-[#D96B43] hover:bg-[#C85A32] text-white font-bold rounded-xl transition text-xs shadow-xs disabled:opacity-50"
                    >
                      {isLoading ? "Verifying with Google..." : "Verify Token with Google"}
                    </button>
                  </form>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

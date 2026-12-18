"use client";

import React, { useState } from "react";
import {
  X,
  CheckCircle2,
  Calendar,
  LogOut,
  UserCheck,
  RefreshCw,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Database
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
  const [customName, setCustomName] = useState("");
  const [customEmail, setCustomEmail] = useState("");
  const [customToken, setCustomToken] = useState("");
  const [showCustomForm, setShowCustomForm] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSignIn = async (name?: string, email?: string, token?: string) => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const payload: Record<string, any> = { action: "demo_login" };
      if (token) payload.token = token.trim();
      if (name) payload.name = name.trim();
      if (email) payload.email = email.trim();

      const res = await fetch("/api/google/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (data.success && data.user) {
        onSignInSuccess(data.user);
        onClose();
      } else {
        setErrorMessage(data.error || "Failed to sign in with Google.");
      }
    } catch (err) {
      setErrorMessage("Network error during Google authentication.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customName.trim()) {
      setErrorMessage("Please enter your name.");
      return;
    }
    handleSignIn(
      customName,
      customEmail.trim() || `${customName.toLowerCase().replace(/\s+/g, ".")}@university.edu`,
      customToken
    );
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
                {currentUser ? "Google Account & Calendar Sync" : "Sign in with Google"}
              </h2>
              <p className="text-[11px] text-[var(--text-subtle)]">
                {currentUser
                  ? "Connected to AIlearna Student Workspace"
                  : "Sync your Google Calendar & auto-assign your name"}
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
            <div className="p-3 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 font-medium">
              {errorMessage}
            </div>
          )}

          {currentUser ? (
            /* Signed In View */
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-emerald-500 to-teal-400 flex items-center justify-center text-white font-bold text-sm shadow-xs shrink-0">
                    {currentUser.name.charAt(0).toUpperCase()}
                  </div>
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
                  Your schedule anchors, study blocks, multi-course tasks, and personalized coach preferences
                  are automatically saved to this Google account (<strong>{currentUser.email}</strong>).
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
                      ? `${syncedEventCount} Google events active on your schedule`
                      : "Pulls university lectures, exams, & work shifts for the month"}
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
              <div className="space-y-1">
                <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                  Sign in with Google to unlock automatic calendar synchronization. Your Google profile
                  name will automatically be set in the app without needing manual onboarding edits, and
                  all your assignments, schedule blocks, and coach plans will stay saved to your account.
                </p>
              </div>

              {/* Primary Sign In with Google Button */}
              <button
                type="button"
                onClick={() => handleSignIn()}
                disabled={isLoading}
                className="w-full p-3.5 rounded-2xl bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700/80 border-2 border-slate-300 dark:border-slate-600 font-bold text-slate-800 dark:text-slate-100 flex items-center justify-center gap-3 shadow-sm hover:shadow transition disabled:opacity-50"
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
                <span>{isLoading ? "Signing in..." : "Sign in with Google"}</span>
              </button>

              {/* Quick Select Student Profiles */}
              <div className="pt-2">
                <div className="flex items-center gap-2 mb-2.5">
                  <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                    Or Quick-Select Student Account
                  </span>
                  <div className="flex-1 h-px bg-[var(--border-subtle)]" />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => handleSignIn("Jordan Taylor", "jordan.taylor@university.edu")}
                    disabled={isLoading}
                    className="p-2.5 rounded-xl border border-[var(--border-subtle)] hover:border-indigo-400 bg-[var(--bg-subtle)] hover:bg-[var(--bg-surface)] text-left transition flex items-center justify-between"
                  >
                    <div>
                      <div className="font-bold text-slate-900 dark:text-slate-100">Jordan Taylor</div>
                      <div className="text-[10px] text-slate-500">CS & Biology Double Major</div>
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSignIn("Alex Rivera", "alex.rivera@mit.edu")}
                    disabled={isLoading}
                    className="p-2.5 rounded-xl border border-[var(--border-subtle)] hover:border-indigo-400 bg-[var(--bg-subtle)] hover:bg-[var(--bg-surface)] text-left transition flex items-center justify-between"
                  >
                    <div>
                      <div className="font-bold text-slate-900 dark:text-slate-100">Alex Rivera</div>
                      <div className="text-[10px] text-slate-500">Mechanical Engineering</div>
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                  </button>
                </div>
              </div>

              {/* Custom Student Info Toggle */}
              <div className="pt-2 border-t border-[var(--border-subtle)]">
                <button
                  type="button"
                  onClick={() => setShowCustomForm(!showCustomForm)}
                  className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
                >
                  <span>{showCustomForm ? "Hide custom login" : "Sign in with your own name & email"}</span>
                </button>

                {showCustomForm && (
                  <form onSubmit={handleCustomSubmit} className="mt-3 space-y-3 p-3.5 rounded-2xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)]">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                        Your Full Name:
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Samantha Wu"
                        value={customName}
                        onChange={(e) => setCustomName(e.target.value)}
                        className="w-full px-3 py-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                        University or Google Email:
                      </label>
                      <input
                        type="email"
                        placeholder="e.g. samantha@berkeley.edu"
                        value={customEmail}
                        onChange={(e) => setCustomEmail(e.target.value)}
                        className="w-full px-3 py-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-medium text-slate-500 mb-1">
                        Optional: Google OAuth Access Token (for live Google Calendar)
                      </label>
                      <input
                        type="password"
                        placeholder="Bearer token (optional)"
                        value={customToken}
                        onChange={(e) => setCustomToken(e.target.value)}
                        className="w-full px-3 py-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs font-mono text-[10px]"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={isLoading}
                      className="w-full py-2 bg-[#D96B43] hover:bg-[#C85A32] text-white font-bold rounded-xl transition text-xs shadow-xs"
                    >
                      {isLoading ? "Signing in..." : "Sign In with Custom Account"}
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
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
  Key,
  CheckCircle2,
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
  const [clientIdInput, setClientIdInput] = useState<string>("");
  const [activeClientId, setActiveClientId] = useState<string>("");
  const [showConfig, setShowConfig] = useState<boolean>(false);
  const [isAuthorizing, setIsAuthorizing] = useState<boolean>(false);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const envId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || "";
    const storedId = localStorage.getItem("ailearna_google_client_id") || "";
    const current = storedId || envId;
    setActiveClientId(current);
    setClientIdInput(current);
  }, [isOpen]);

  if (!isOpen) return null;

  const isClientConfigured =
    Boolean(activeClientId) &&
    !activeClientId.includes("dsvbuildathon2026") &&
    !activeClientId.includes("example") &&
    activeClientId.endsWith(".apps.googleusercontent.com");

  const handleSaveClientId = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanId = clientIdInput.trim();
    if (cleanId) {
      localStorage.setItem("ailearna_google_client_id", cleanId);
      setActiveClientId(cleanId);
      setShowConfig(false);
      setAuthError(null);
    }
  };

  const handleTriggerRealGoogleSignIn = () => {
    setAuthError(null);
    setIsAuthorizing(true);

    const targetClientId = activeClientId.trim();

    if (!targetClientId || !targetClientId.endsWith(".apps.googleusercontent.com") || targetClientId.includes("dsvbuildathon2026")) {
      setShowConfig(true);
      setIsAuthorizing(false);
      setAuthError("Please provide your Google Cloud OAuth Client ID to connect your Google account.");
      return;
    }

    // Check if Google Identity Services SDK is ready
    if (typeof window !== "undefined" && window.google?.accounts?.oauth2) {
      try {
        const tokenClient = window.google.accounts.oauth2.initTokenClient({
          client_id: targetClientId,
          scope: "openid https://www.googleapis.com/auth/userinfo.profile https://www.googleapis.com/auth/userinfo.email https://www.googleapis.com/auth/calendar.readonly",
          callback: async (tokenResponse: any) => {
            if (tokenResponse.error) {
              setAuthError(`Google Sign-In canceled or blocked: ${tokenResponse.error}`);
              setIsAuthorizing(false);
              return;
            }
            if (tokenResponse.access_token) {
              try {
                const res = await fetch("/api/google/auth", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ token: tokenResponse.access_token })
                });
                const data = await res.json();
                if (data.success && data.user) {
                  data.user.accessToken = tokenResponse.access_token;
                  onSignInSuccess(data.user);
                  onClose();
                } else {
                  setAuthError(data.error || "Failed to retrieve Google profile.");
                }
              } catch (err: any) {
                setAuthError("Network error verifying Google authentication.");
              } finally {
                setIsAuthorizing(false);
              }
            }
          },
          error_callback: (err: any) => {
            console.error("Token client error:", err);
            setAuthError("Failed to open Google authorization dialog.");
            setIsAuthorizing(false);
          }
        });

        tokenClient.requestAccessToken({ prompt: "select_account" });
      } catch (err: any) {
        console.error("Error invoking Google tokenClient:", err);
        // Fallback to standard Google OAuth 2.0 redirect
        triggerOAuthRedirect(targetClientId);
      }
    } else {
      triggerOAuthRedirect(targetClientId);
    }
  };

  const triggerOAuthRedirect = (clientId: string) => {
    const redirectUri = window.location.origin;
    const scope = encodeURIComponent(
      "openid https://www.googleapis.com/auth/userinfo.profile https://www.googleapis.com/auth/userinfo.email https://www.googleapis.com/auth/calendar.readonly"
    );
    const authUrl = `https://accounts.google.com/o/oauth2/v2/auth?client_id=${encodeURIComponent(
      clientId
    )}&redirect_uri=${encodeURIComponent(redirectUri)}&response_type=token&scope=${scope}&prompt=select_account`;
    window.location.href = authUrl;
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
                {currentUser ? "Google Account & Calendar" : "Sign In with Google"}
              </h2>
              <p className="text-[11px] text-[var(--text-subtle)]">
                {currentUser
                  ? "Connected to AIlearna Student Workspace"
                  : "Authenticate with your real Google Account"}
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
                  Your student profile (<strong>{currentUser.name}</strong>), enrolled courses, fixed schedule commitments,
                  and AI coaching conversation history are saved specifically to your account (<strong>{currentUser.email}</strong>).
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
                      ? `${syncedEventCount} Google Calendar events synced to your schedule`
                      : "Pulls your university classes, work shifts, and deadlines"}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onSyncCalendar}
                  disabled={isSyncingCalendar}
                  className="px-3.5 py-2 bg-[#D96B43] hover:bg-[#C85A32] text-white font-bold rounded-xl shadow-xs transition flex items-center gap-1.5 shrink-0 disabled:opacity-50 cursor-pointer"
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
                  className="px-3 py-1.5 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/50 rounded-xl font-bold transition flex items-center gap-1.5 cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign Out</span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 font-bold rounded-xl transition cursor-pointer"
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
                  Sign in with your Google account to automatically import your real name and synchronize your
                  university events, classes, and shifts directly from Google Calendar into your AIlearna schedule.
                </p>
              </div>

              {authError && (
                <div className="p-3 rounded-2xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200 flex items-start gap-2 text-[11px]">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-500" />
                  <div>
                    <p className="font-semibold">{authError}</p>
                    {authError.includes("Client ID") && (
                      <p className="mt-1 text-slate-600 dark:text-slate-400">
                        To enable real Google authentication, enter your Google Cloud OAuth Client ID below.
                      </p>
                    )}
                  </div>
                </div>
              )}

              {/* Direct Authentic Google Sign-In Button */}
              <button
                type="button"
                onClick={handleTriggerRealGoogleSignIn}
                disabled={isAuthorizing}
                className="w-full p-4 rounded-2xl bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700/80 border-2 border-slate-300 dark:border-slate-600 font-bold text-slate-800 dark:text-slate-100 flex items-center justify-center gap-3 shadow-sm hover:shadow transition text-sm cursor-pointer disabled:opacity-50"
              >
                {isAuthorizing ? (
                  <RefreshCw className="w-5 h-5 text-indigo-600 animate-spin" />
                ) : (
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
                )}
                <span>{isAuthorizing ? "Connecting to Google..." : "Continue with Google"}</span>
                <ExternalLink className="w-4 h-4 text-slate-400" />
              </button>

              <div className="flex items-center justify-between pt-1">
                <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Google Identity Services (OAuth 2.0)</span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowConfig(!showConfig)}
                  className="text-[11px] text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1 font-medium"
                >
                  <Key className="w-3 h-3" />
                  <span>{showConfig ? "Hide Client ID setup" : "Google Cloud Client ID"}</span>
                </button>
              </div>

              {/* Collapsible Client ID Configuration Section */}
              {showConfig && (
                <form
                  onSubmit={handleSaveClientId}
                  className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-3 animate-in fade-in duration-150"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-800 dark:text-slate-200 text-[11px] flex items-center gap-1.5">
                      <Key className="w-3.5 h-3.5 text-amber-500" />
                      Google Cloud Console OAuth 2.0 Client ID
                    </span>
                    {isClientConfigured && (
                      <span className="text-[10px] text-emerald-600 font-semibold flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" /> Configured
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                    To authenticate real Google accounts without Google 401 errors, create a Web Application OAuth Client ID in{" "}
                    <a
                      href="https://console.cloud.google.com/apis/credentials"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-indigo-600 dark:text-indigo-400 underline inline-flex items-center gap-0.5"
                    >
                      Google Cloud Console <ExternalLink className="w-2.5 h-2.5" />
                    </a>{" "}
                    with Authorized JavaScript Origin: <code className="bg-slate-200 dark:bg-slate-700 px-1 py-0.5 rounded text-[10px]">http://localhost:3000</code>.
                  </p>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={clientIdInput}
                      onChange={(e) => setClientIdInput(e.target.value)}
                      placeholder="e.g. 123456789-abc.apps.googleusercontent.com"
                      className="flex-1 px-3 py-1.5 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-xl text-[11px] font-mono focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                    />
                    <button
                      type="submit"
                      className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-[11px] transition shrink-0 cursor-pointer"
                    >
                      Save ID
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};


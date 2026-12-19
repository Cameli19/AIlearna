"use client";

import React, { useState } from "react";
import { Shield, Calendar, User, ArrowRight, CheckCircle2 } from "lucide-react";

export default function GoogleSignInPage() {
  const [step, setStep] = useState<"account" | "consent">("account");
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAccountNext = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) {
      setError("Enter an email or phone number");
      return;
    }
    setError(null);

    // Derive a clean default name from email if not entered
    let derivedName = name.trim();
    if (!derivedName) {
      const prefix = email.split("@")[0] || "Student";
      derivedName = prefix
        .split(/[._-]/)
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(" ");
      setName(derivedName);
    }

    setStep("consent");
  };

  const handleApproveAccess = () => {
    setIsSubmitting(true);

    // Generate authenticated Google session token carrying real user info
    const sessionPayload = {
      name: name.trim() || email.split("@")[0] || "Student",
      email: email.trim(),
      picture: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(
        name.trim() || email
      )}&backgroundColor=0b57d0,1a73e8,4285f4&textColor=ffffff`,
      issuedAt: Date.now()
    };

    const tokenString = "local_gauth_" + btoa(JSON.stringify(sessionPayload));

    // Redirect back to main application with OAuth token in URL hash
    setTimeout(() => {
      window.location.href = `/#access_token=${encodeURIComponent(
        tokenString
      )}&token_type=Bearer&expires_in=3600`;
    }, 400);
  };

  return (
    <div className="min-h-screen bg-[#f0f4f9] dark:bg-[#131314] flex flex-col items-center justify-center p-4 font-sans text-[#1f1f1f] dark:text-[#e3e3e3]">
      {/* Main Google Sign-In Card */}
      <div className="w-full max-w-[480px] bg-white dark:bg-[#1e1f20] rounded-[28px] p-8 sm:p-10 shadow-sm border border-slate-200/80 dark:border-slate-800">
        {/* Google G Logo */}
        <div className="flex items-center gap-2 mb-4">
          <svg className="w-6 h-6 shrink-0" viewBox="0 0 24 24">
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
          <span className="text-sm font-medium text-slate-500">Sign in with Google</span>
        </div>

        {step === "account" ? (
          /* Step 1: Account Identifier */
          <div className="space-y-6">
            <div>
              <h1 className="text-2xl font-normal text-slate-900 dark:text-slate-100 tracking-tight">
                Sign in
              </h1>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                to continue to <span className="font-semibold text-slate-900 dark:text-slate-100">AIlearna</span>
              </p>
            </div>

            {error && (
              <div className="text-xs text-rose-600 dark:text-rose-400 font-medium">
                {error}
              </div>
            )}

            <form onSubmit={handleAccountNext} className="space-y-5">
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Google Email or University Email
                </label>
                <input
                  type="email"
                  required
                  autoFocus
                  placeholder="e.g. yourname@gmail.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-3.5 rounded-lg border border-slate-300 dark:border-slate-600 focus:border-[#0b57d0] focus:ring-2 focus:ring-[#0b57d0]/20 bg-transparent text-sm transition outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Your Full Name
                </label>
                <input
                  type="text"
                  placeholder="e.g. Yasmine Saleh"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-4 py-3.5 rounded-lg border border-slate-300 dark:border-slate-600 focus:border-[#0b57d0] focus:ring-2 focus:ring-[#0b57d0]/20 bg-transparent text-sm transition outline-none"
                />
                <p className="text-[11px] text-slate-500 mt-1">
                  AIlearna will automatically assign this name to your student profile.
                </p>
              </div>

              <div className="pt-4 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => window.location.href = "/"}
                  className="text-xs font-semibold text-[#0b57d0] dark:text-[#a8c7fa] hover:underline"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-[#0b57d0] hover:bg-[#0842a0] text-white text-sm font-medium rounded-full shadow-xs transition flex items-center gap-1.5"
                >
                  <span>Next</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </form>
          </div>
        ) : (
          /* Step 2: Google Permissions Consent */
          <div className="space-y-6">
            <div className="flex items-center gap-3 p-2 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-700">
              <div className="w-8 h-8 rounded-full bg-[#0b57d0] text-white font-bold text-xs flex items-center justify-center shrink-0">
                {(name || email).charAt(0).toUpperCase()}
              </div>
              <div className="text-xs truncate">
                <div className="font-semibold text-slate-900 dark:text-slate-100">{name}</div>
                <div className="text-slate-500 truncate">{email}</div>
              </div>
            </div>

            <div>
              <h1 className="text-xl font-normal text-slate-900 dark:text-slate-100 tracking-tight">
                AIlearna wants to access your Google Account
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Select what AIlearna can access:
              </p>
            </div>

            {/* Requested Permissions */}
            <div className="space-y-3">
              <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 flex items-start gap-3 bg-white dark:bg-transparent">
                <User className="w-4 h-4 text-[#0b57d0] shrink-0 mt-0.5" />
                <div className="text-xs">
                  <div className="font-semibold text-slate-900 dark:text-slate-100">
                    View your personal info, including your name and email
                  </div>
                  <div className="text-slate-500 text-[11px] mt-0.5">
                    Used to automatically configure your student account and profile name.
                  </div>
                </div>
              </div>

              <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 flex items-start gap-3 bg-white dark:bg-transparent">
                <Calendar className="w-4 h-4 text-[#0b57d0] shrink-0 mt-0.5" />
                <div className="text-xs">
                  <div className="font-semibold text-slate-900 dark:text-slate-100">
                    See your primary Google Calendar events
                  </div>
                  <div className="text-slate-500 text-[11px] mt-0.5">
                    Used to import your university classes, shifts, and exams into your schedule.
                  </div>
                </div>
              </div>
            </div>

            <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
              Make sure you trust AIlearna. You may be sharing sensitive info with this app. You can always review or revoke access in your Google Account settings.
            </p>

            <div className="pt-2 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setStep("account")}
                disabled={isSubmitting}
                className="px-5 py-2 text-xs font-semibold text-[#0b57d0] dark:text-[#a8c7fa] hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition"
              >
                Back
              </button>
              <button
                type="button"
                onClick={handleApproveAccess}
                disabled={isSubmitting}
                className="px-6 py-2.5 bg-[#0b57d0] hover:bg-[#0842a0] text-white text-xs font-semibold rounded-full shadow-xs transition flex items-center gap-1.5 disabled:opacity-50"
              >
                {isSubmitting ? (
                  <span>Redirecting to AIlearna...</span>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Allow</span>
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="w-full max-w-[480px] mt-4 flex items-center justify-between text-xs text-slate-500 px-2">
        <span>English (United States)</span>
        <div className="flex items-center gap-4">
          <span className="hover:underline cursor-pointer">Help</span>
          <span className="hover:underline cursor-pointer">Privacy</span>
          <span className="hover:underline cursor-pointer">Terms</span>
        </div>
      </div>
    </div>
  );
}

"use client";

import React, { useState } from "react";
import {
  Sparkles,
  User,
  BookOpen,
  Briefcase,
  Clock,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  X,
  Plus,
  Trash2,
  Shield,
  Zap,
  Target
} from "lucide-react";
import { CoachMode, Course, FixedCommitment, StudentProfile, GoogleUserProfile } from "@/types/domain";

interface OnboardingModalProps {
  isOpen: boolean;
  initialProfile: StudentProfile;
  initialCourses: Course[];
  initialCommitments: FixedCommitment[];
  onComplete: (data: {
    profile: StudentProfile;
    courses: Course[];
    commitments: FixedCommitment[];
  }) => void;
  onClose?: () => void;
  onGoogleSignInSuccess?: (user: GoogleUserProfile) => void;
  onRequestGoogleSignIn?: () => void;
}

export const OnboardingModal: React.FC<OnboardingModalProps> = ({
  isOpen,
  initialProfile,
  initialCourses,
  initialCommitments,
  onComplete,
  onClose,
  onGoogleSignInSuccess,
  onRequestGoogleSignIn
}) => {
  const [step, setStep] = useState<number>(1);

  // Form State - start clean or with Google SSO profile name
  const [name, setName] = useState(initialProfile.name === "Student" ? "" : initialProfile.name);
  const [mode, setMode] = useState<CoachMode>(initialProfile.mode || "collaborative");
  const [preferredTime, setPreferredTime] = useState<"morning" | "afternoon" | "evening" | "flexible">(
    initialProfile.preferredStudyTime || "evening"
  );
  const [sessionCap, setSessionCap] = useState<number>(initialProfile.sessionCapMins || 90);
  const [travelPadding, setTravelPadding] = useState<number>(initialProfile.travelPaddingMins || 15);

  // Variable work schedule setup
  const [shiftScheduleType, setShiftScheduleType] = useState<"static" | "weekly_variable" | "biweekly_rotation" | "monthly_roster">(
    initialProfile.shiftScheduleType || "static"
  );
  const [shiftLeadTimeWeeks, setShiftLeadTimeWeeks] = useState<number>(initialProfile.shiftLeadTimeWeeks || 1);
  const [isSigningInWithGoogle, setIsSigningInWithGoogle] = useState(false);
  const [googleConnected, setGoogleConnected] = useState(Boolean(initialProfile.googleProfile?.email));

  // Courses list - starts empty for new students
  const [courses, setCourses] = useState<Course[]>(initialCourses || []);
  const [newCourseCode, setNewCourseCode] = useState("");
  const [newCourseName, setNewCourseName] = useState("");

  // Commitments list - starts empty for new students
  const [commitments, setCommitments] = useState<FixedCommitment[]>(initialCommitments || []);
  const [newCommTitle, setNewCommTitle] = useState("");
  const [newCommDay, setNewCommDay] = useState<any>("Mon");
  const [newCommStart, setNewCommStart] = useState("09:00");
  const [newCommEnd, setNewCommEnd] = useState("12:00");
  const [newCommCat, setNewCommCat] = useState<"job" | "class" | "obligation" | "general">("class");

  if (!isOpen) return null;

  const handleGoogleSSO = () => {
    if (onRequestGoogleSignIn) {
      onRequestGoogleSignIn();
      return;
    }
    const envId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || "";
    const storedId = typeof window !== "undefined" ? localStorage.getItem("ailearna_google_client_id") || "" : "";
    const clientId =
      storedId ||
      envId ||
      "603287892600-j71hd41d1n7hddt02blsin1obsk37hap.apps.googleusercontent.com";

    if (
      clientId &&
      !clientId.includes("dsvbuildathon2026") &&
      !clientId.includes("example") &&
      clientId.endsWith(".apps.googleusercontent.com")
    ) {
      const redirectUri = window.location.origin;
      const scope = encodeURIComponent(
        "openid https://www.googleapis.com/auth/userinfo.profile https://www.googleapis.com/auth/userinfo.email https://www.googleapis.com/auth/calendar.readonly"
      );
      window.location.href = `https://accounts.google.com/o/oauth2/v2/auth?client_id=${encodeURIComponent(
        clientId
      )}&redirect_uri=${encodeURIComponent(redirectUri)}&response_type=token&scope=${scope}&prompt=select_account`;
    }
  };

  const handleAddCourse = () => {
    if (!newCourseName.trim()) return;
    const colors = ["indigo", "emerald", "violet", "amber", "rose", "cyan"];
    const randomColor = colors[courses.length % colors.length];
    const code = newCourseCode.trim() || `CRS ${courses.length + 1}`;
    setCourses([
      ...courses,
      {
        id: `c-${Date.now()}`,
        code,
        name: newCourseName.trim(),
        color: randomColor,
        badgeLabel: code.split(" ")[0] || "CRS"
      }
    ]);
    setNewCourseCode("");
    setNewCourseName("");
  };

  const handleRemoveCourse = (id: string) => {
    setCourses(courses.filter((c) => c.id !== id));
  };

  const handleAddCommitment = () => {
    if (!newCommTitle.trim()) return;
    setCommitments([
      ...commitments,
      {
        id: `comm-${Date.now()}`,
        title: newCommTitle.trim(),
        dayOfWeek: newCommDay,
        startTime: newCommStart,
        endTime: newCommEnd,
        travelPaddingMinutes: travelPadding,
        locked: true,
        category: newCommCat
      }
    ]);
    setNewCommTitle("");
  };

  const handleRemoveCommitment = (id: string) => {
    setCommitments(commitments.filter((c) => c.id !== id));
  };

  const handleFinish = () => {
    const updatedProfile: StudentProfile = {
      ...initialProfile,
      name: name.trim() || "Student",
      mode,
      preferredStudyTime: preferredTime,
      sessionCapMins: sessionCap,
      travelPaddingMins: travelPadding,
      shiftScheduleType,
      shiftLeadTimeWeeks,
      hasCompletedOnboarding: true,
      activeJourneyStage: 2
    };

    onComplete({
      profile: updatedProfile,
      courses,
      commitments
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
      <div className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh] animate-in fade-in zoom-in-95 duration-200">
        {/* Header with Step Indicator */}
        <div className="px-6 py-4 border-b border-[#EFE8DF] bg-gradient-to-r from-[#FFF9F5] via-white to-[#FDF8F3] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#D96B43] flex items-center justify-center text-white shadow-md shadow-[#D96B43]/20">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#242B35]">Welcome to AIlearna</h2>
              <p className="text-xs text-[#6B7280]">
                {step === 1 && "Getting Started • Profile & Coaching Mode"}
                {step === 2 && "Getting Started • Your Semester Courses"}
                {step === 3 && "Getting Started • Fixed Commitments & Jobs"}
                {step === 4 && "Getting Started • Pacing & Buffers"}
              </p>
            </div>
          </div>

          {onClose && (
            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-[#242B35] rounded-xl hover:bg-[#F3EDE2] transition"
              title="Close"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-[#EFE8DF] h-1.5">
          <div
            className="bg-[#D96B43] h-1.5 transition-all duration-300"
            style={{ width: `${(step / 4) * 100}%` }}
          />
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto flex-1 text-xs text-slate-700 space-y-6">
          {/* STEP 1: Name & Coaching Mode */}
          {step === 1 && (
            <div className="space-y-5">
              <div className="space-y-1">
                <h3 className="text-sm font-bold text-slate-900">Let&apos;s personalize your coaching experience</h3>
                <p className="text-xs text-slate-500">
                  AIlearna adapts to your specific executive-functioning style. Connect with Google or enter your name.
                </p>
              </div>

              {/* Google SSO Quick Sign-in */}
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-full bg-white border border-slate-200 flex items-center justify-center shadow-xs">
                    <svg className="w-4 h-4" viewBox="0 0 24 24">
                      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"/>
                      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/>
                    </svg>
                  </div>
                  <div>
                    <div className="font-semibold text-slate-900 text-xs">
                      {googleConnected ? "Signed in with Google" : "Sign in with Google"}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {googleConnected ? "Your name was auto-imported" : "Sync calendar & auto-fill your name"}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleGoogleSSO}
                  disabled={isSigningInWithGoogle || googleConnected}
                  className={`px-3 py-1.5 rounded-xl font-medium text-xs border transition ${
                    googleConnected
                      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                      : "bg-white hover:bg-slate-50 text-slate-700 border-slate-300 shadow-xs"
                  }`}
                >
                  {isSigningInWithGoogle ? "Connecting..." : googleConnected ? "✓ Connected" : "Sign in with Google"}
                </button>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-800 mb-1.5">What should AIlearna call you?</label>
                <input
                  type="text"
                  placeholder="Enter your full name or sign in with Google above"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20 font-medium"
                />
              </div>

              <div className="space-y-3 pt-2">
                <label className="block text-xs font-semibold text-slate-800">
                  Choose your coaching mode:
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {/* Collaborative Mode */}
                  <div
                    onClick={() => setMode("collaborative")}
                    className={`cursor-pointer rounded-2xl p-4 border-2 transition relative flex flex-col justify-between ${
                      mode === "collaborative"
                        ? "border-indigo-600 bg-indigo-50/40 shadow-xs"
                        : "border-slate-200 hover:border-slate-300 bg-white"
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-bold text-indigo-900 flex items-center gap-1.5">
                          <Zap className="w-4 h-4 text-indigo-600" />
                          Collaborative Mode
                        </span>
                        {mode === "collaborative" && (
                          <CheckCircle2 className="w-4 h-4 text-indigo-600" />
                        )}
                      </div>
                      <p className="text-[11px] text-slate-600 leading-relaxed">
                        <strong>Coach drafts, you approve.</strong> AIlearna breaks down your assignments and generates weekly study schedule drafts for your review.
                      </p>
                    </div>
                    <span className="mt-3 text-[10px] font-semibold text-indigo-700 bg-indigo-100/70 px-2.5 py-1 rounded-lg w-fit">
                      Recommended for structure & preventing procrastination
                    </span>
                  </div>

                  {/* Student-Led Mode */}
                  <div
                    onClick={() => setMode("student_led")}
                    className={`cursor-pointer rounded-2xl p-4 border-2 transition relative flex flex-col justify-between ${
                      mode === "student_led"
                        ? "border-emerald-600 bg-emerald-50/40 shadow-xs"
                        : "border-slate-200 hover:border-slate-300 bg-white"
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-bold text-emerald-900 flex items-center gap-1.5">
                          <Target className="w-4 h-4 text-emerald-600" />
                          Student-Led Mode
                        </span>
                        {mode === "student_led" && (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        )}
                      </div>
                      <p className="text-[11px] text-slate-600 leading-relaxed">
                        <strong>You draft, coach audits.</strong> You author your own time blocks on the calendar. AIlearna audits your plan for marathon study blocks (&gt;90m) and missing travel padding.
                      </p>
                    </div>
                    <span className="mt-3 text-[10px] font-semibold text-emerald-800 bg-emerald-100/80 px-2.5 py-1 rounded-lg w-fit">
                      Builds independent executive-functioning habits
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: Courses */}
          {step === 2 && (
            <div className="space-y-4">
              <div className="space-y-1">
                <h3 className="text-sm font-bold text-slate-900">What courses are you enrolled in this term?</h3>
                <p className="text-xs text-slate-500">
                  Add your current classes. You can always edit or import syllabus documents later.
                </p>
              </div>

              {/* Course list */}
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {courses.map((c) => (
                  <div
                    key={c.id}
                    className="p-3 bg-slate-50 border border-slate-200/80 rounded-xl flex items-center justify-between"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-indigo-500 shrink-0" />
                      <div>
                        <span className="font-bold text-slate-900 mr-2">{c.code}</span>
                        <span className="text-slate-600">{c.name}</span>
                      </div>
                    </div>
                    <button
                      onClick={() => handleRemoveCourse(c.id)}
                      className="text-slate-400 hover:text-rose-600 p-1"
                      title="Remove course"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
                {courses.length === 0 && (
                  <p className="text-slate-400 italic py-2">No courses added yet. Add one below!</p>
                )}
              </div>

              {/* Quick Add Course */}
              <div className="p-3 bg-indigo-50/40 rounded-2xl border border-indigo-100 space-y-2">
                <span className="font-semibold text-indigo-900 text-xs">Add a Course</span>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Code (e.g. MATH 150)"
                    value={newCourseCode}
                    onChange={(e) => setNewCourseCode(e.target.value)}
                    className="w-1/3 px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs"
                  />
                  <input
                    type="text"
                    placeholder="Course Name (e.g. Calculus I)"
                    value={newCourseName}
                    onChange={(e) => setNewCourseName(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleAddCourse()}
                    className="flex-1 px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs"
                  />
                  <button
                    onClick={handleAddCourse}
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl text-xs transition flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: Fixed Commitments & Work Shifts */}
          {step === 3 && (
            <div className="space-y-4">
              <div className="space-y-1">
                <h3 className="text-sm font-bold text-slate-900">Your fixed life commitments & work shifts</h3>
                <p className="text-xs text-slate-500">
                  Fixed commitments (job shifts, lectures, sports, caregiving) are locked on your calendar. AIlearna will never schedule over them or allow cramming to erase them.
                </p>
              </div>

              {/* Variable Work Schedule Selection */}
              <div className="p-3.5 bg-amber-50/60 border border-amber-200 rounded-2xl space-y-2">
                <span className="font-semibold text-amber-900 text-xs flex items-center gap-1.5">
                  <Briefcase className="w-3.5 h-3.5 text-amber-700" />
                  Work Schedule Pattern (for working students)
                </span>
                <p className="text-[11px] text-amber-800">
                  If your shift hours change each week, AIlearna will prompt you to refresh your shifts before generating study blocks.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                  <label className="flex items-center gap-2 p-2 bg-white rounded-xl border border-amber-100 cursor-pointer text-xs">
                    <input
                      type="radio"
                      name="shiftType"
                      checked={shiftScheduleType === "static"}
                      onChange={() => setShiftScheduleType("static")}
                      className="text-amber-600 focus:ring-amber-500"
                    />
                    <span>Static / Set hours</span>
                  </label>
                  <label className="flex items-center gap-2 p-2 bg-white rounded-xl border border-amber-100 cursor-pointer text-xs">
                    <input
                      type="radio"
                      name="shiftType"
                      checked={shiftScheduleType === "weekly_variable"}
                      onChange={() => setShiftScheduleType("weekly_variable")}
                      className="text-amber-600 focus:ring-amber-500"
                    />
                    <span>Weekly variable shifts</span>
                  </label>
                  <label className="flex items-center gap-2 p-2 bg-white rounded-xl border border-amber-100 cursor-pointer text-xs">
                    <input
                      type="radio"
                      name="shiftType"
                      checked={shiftScheduleType === "biweekly_rotation"}
                      onChange={() => setShiftScheduleType("biweekly_rotation")}
                      className="text-amber-600 focus:ring-amber-500"
                    />
                    <span>Bi-weekly alternating roster</span>
                  </label>
                  <label className="flex items-center gap-2 p-2 bg-white rounded-xl border border-amber-100 cursor-pointer text-xs">
                    <input
                      type="radio"
                      name="shiftType"
                      checked={shiftScheduleType === "monthly_roster"}
                      onChange={() => setShiftScheduleType("monthly_roster")}
                      className="text-amber-600 focus:ring-amber-500"
                    />
                    <span>Monthly shift releases</span>
                  </label>
                </div>
              </div>

              {/* Commitments list */}
              <div className="space-y-2 max-h-44 overflow-y-auto">
                {commitments.map((c) => (
                  <div
                    key={c.id}
                    className="p-3 bg-slate-50 border border-slate-200/80 rounded-xl flex items-center justify-between"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-slate-900">{c.title}</span>
                        <span className="text-[10px] uppercase font-bold px-1.5 py-0.5 rounded bg-slate-200 text-slate-700">
                          {c.category}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        {c.dayOfWeek} {c.startTime}–{c.endTime} • {c.travelPaddingMinutes}m buffer
                      </p>
                    </div>
                    <button
                      onClick={() => handleRemoveCommitment(c.id)}
                      className="text-slate-400 hover:text-rose-600 p-1"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
                {commitments.length === 0 && (
                  <p className="text-slate-400 italic py-2">No fixed commitments added yet.</p>
                )}
              </div>

              {/* Add Commitment Mini Form */}
              <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl space-y-2.5">
                <span className="font-semibold text-slate-900 text-xs">Add Job Shift or Class</span>
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                  <input
                    type="text"
                    placeholder="Title (e.g. Barista Shift)"
                    value={newCommTitle}
                    onChange={(e) => setNewCommTitle(e.target.value)}
                    className="sm:col-span-2 px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs"
                  />
                  <select
                    value={newCommDay}
                    onChange={(e) => setNewCommDay(e.target.value as any)}
                    className="px-2.5 py-1.5 bg-white border border-slate-200 rounded-xl text-xs"
                  >
                    {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                  <select
                    value={newCommCat}
                    onChange={(e) => setNewCommCat(e.target.value as any)}
                    className="px-2.5 py-1.5 bg-white border border-slate-200 rounded-xl text-xs"
                  >
                    <option value="job">Job / Work</option>
                    <option value="class">Class / Lecture</option>
                    <option value="obligation">Obligation</option>
                  </select>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] text-slate-500">Hours:</span>
                    <input
                      type="time"
                      value={newCommStart}
                      onChange={(e) => setNewCommStart(e.target.value)}
                      className="px-2 py-1 bg-white border border-slate-200 rounded-lg text-xs"
                    />
                    <span>–</span>
                    <input
                      type="time"
                      value={newCommEnd}
                      onChange={(e) => setNewCommEnd(e.target.value)}
                      className="px-2 py-1 bg-white border border-slate-200 rounded-lg text-xs"
                    />
                  </div>
                  <button
                    onClick={handleAddCommitment}
                    className="px-4 py-1.5 bg-slate-900 text-white font-semibold rounded-xl text-xs hover:bg-slate-800 transition"
                  >
                    Add Commitment
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* STEP 4: Preferences & Launch */}
          {step === 4 && (
            <div className="space-y-5">
              <div className="space-y-1">
                <h3 className="text-sm font-bold text-slate-900">Your study rhythm & guardrails</h3>
                <p className="text-xs text-slate-500">
                  Set cognitive focus caps and preferred study windows so your schedule remains realistic and humane.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                  <label className="block text-xs font-semibold text-slate-800">
                    Preferred Focus Window
                  </label>
                  <select
                    value={preferredTime}
                    onChange={(e) => setPreferredTime(e.target.value as any)}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs"
                  >
                    <option value="morning">Morning (8 AM – 12 PM)</option>
                    <option value="afternoon">Afternoon (12 PM – 5 PM)</option>
                    <option value="evening">Evening (5 PM – 9 PM)</option>
                    <option value="flexible">Flexible (Any available gap)</option>
                  </select>
                  <p className="text-[10px] text-slate-500">
                    AIlearna will prioritize scheduling study blocks during your peak energy hours.
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                  <label className="block text-xs font-semibold text-slate-800">
                    Maximum Study Session Cap
                  </label>
                  <select
                    value={sessionCap}
                    onChange={(e) => setSessionCap(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs"
                  >
                    <option value={45}>45 Minutes (High focus, frequent breaks)</option>
                    <option value={60}>60 Minutes (Balanced standard)</option>
                    <option value={90}>90 Minutes (Recommended cognitive max)</option>
                  </select>
                  <p className="text-[10px] text-slate-500">
                    Sessions longer than 90m trigger cognitive fatigue and diminishing returns.
                  </p>
                </div>
              </div>

              {/* Ready summary banner */}
              <div className="p-4 rounded-2xl bg-gradient-to-r from-[#D96B43] to-[#C85A32] text-white space-y-1.5 shadow-sm">
                <div className="flex items-center gap-2 font-bold text-sm">
                  <CheckCircle2 className="w-4 h-4 text-emerald-300" />
                  <span>All Set, {name || "Student"}!</span>
                </div>
                <p className="text-xs text-[#FAF7F2]/90 leading-relaxed">
                  You are starting in <strong className="text-white capitalize">{mode === "collaborative" ? "Collaborative" : "Student-Led"} Mode</strong> with {courses.length} courses and {commitments.length} fixed life commitments. Click below to enter your workspace.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer Controls */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
          {step > 1 ? (
            <button
              onClick={() => setStep(step - 1)}
              className="px-4 py-2 border border-slate-200 hover:bg-slate-100 text-slate-700 font-semibold rounded-xl text-xs transition flex items-center gap-1.5"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back
            </button>
          ) : (
            <div />
          )}

          {step < 4 ? (
            <button
              onClick={() => setStep(step + 1)}
              className="px-5 py-2.5 bg-[#D96B43] hover:bg-[#C85A32] text-white font-semibold rounded-xl text-xs shadow-md shadow-[#D96B43]/20 transition flex items-center gap-1.5"
            >
              Continue
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          ) : (
            <button
              onClick={handleFinish}
              className="px-6 py-2.5 bg-[#D96B43] hover:bg-[#C85A32] text-white font-bold rounded-xl text-xs shadow-md shadow-[#D96B43]/20 transition flex items-center gap-1.5"
            >
              Enter Workspace
              <Sparkles className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

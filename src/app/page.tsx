"use client";

import React, { useState, useEffect } from "react";
import {
  Shield,
  RotateCcw,
  Sparkles,
  Calendar,
  Layers,
  HelpCircle,
  AlertTriangle,
  Settings,
  Plus,
  Trash2,
  X,
  BookOpen,
  Briefcase,
  Play,
  Zap,
  Coffee,
  GraduationCap,
  MessageSquare,
  Bell,
  Clock,
  ArrowRight,
  Columns,
  Compass
} from "lucide-react";
import {
  CoachMode,
  StudentProfile,
  Course,
  FixedCommitment,
  Assignment,
  StudyBlock,
  CoachMessage,
  PlanDiffPreviewData,
  SyllabusCandidateItem,
  AgenticActionPayload,
  IfThenPlan,
  WOOPGoal,
  AppTheme
} from "@/types/domain";
import {
  generateDeterministicSchedule,
  validateStudentPlan,
  minutesToTime,
  timeToMinutes
} from "@/lib/scheduler";
import { WeeklyCalendar } from "@/components/WeeklyCalendar";
import { TaskBreakdownPanel } from "@/components/TaskBreakdownPanel";
import { CoachChat } from "@/components/CoachChat";
import { PlanDiffModal } from "@/components/PlanDiffModal";
import { PrivacyHubModal } from "@/components/PrivacyHubModal";
import { SyllabusImportModal } from "@/components/SyllabusImportModal";
import { OnboardingModal } from "@/components/OnboardingModal";
import { FocusWorkPage } from "@/components/FocusWorkPage";
import { ScheduleAdjustModal } from "@/components/ScheduleAdjustModal";
import { WeeklyReflectModal } from "@/components/WeeklyReflectModal";
import { GoogleAuthModal } from "@/components/GoogleAuthModal";
import { GoogleUserProfile } from "@/types/domain";

export default function Home() {
  // Theme & Dark mode state
  const [currentTheme, setCurrentTheme] = useState<AppTheme>("warm");
  const [isDarkMode, setIsDarkMode] = useState<boolean>(false);

  // Google SSO state
  const [googleUser, setGoogleUser] = useState<GoogleUserProfile | null>(null);
  const [isGoogleAuthModalOpen, setIsGoogleAuthModalOpen] = useState(false);
  const [isSyncingGoogle, setIsSyncingGoogle] = useState(false);
  const [syncedGCalCount, setSyncedGCalCount] = useState(0);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  // 1. Core State
  // Check if onboarding completed; if not, initialize clean slate without pre-filled names or courses
  const [profile, setProfile] = useState<StudentProfile>(() => {
    if (typeof window !== "undefined") {
      const onboarded = localStorage.getItem("ailearna_onboarding_completed") || localStorage.getItem("allearna_onboarding_completed");
      if (onboarded) {
        return {
          name: "Alex",
          mode: "collaborative",
          sessionCapMins: 90,
          travelPaddingMins: 15,
          bufferPct: 12,
          preferredStudyTime: "evening",
          nudgeCountToday: 0,
          nudgeCapDaily: 1,
          consecutiveDeclines: 0,
          hasCompletedOnboarding: true,
          activeJourneyStage: 3,
          theme: "warm",
          isDarkMode: false,
          weeklyPlanningDay: "Sun",
          weeklyPlanningTime: "14:00",
          weeklyPlanningEnabled: true,
          shiftScheduleType: "static",
          shiftLeadTimeWeeks: 2
        };
      }
    }
    // Clean initial slate
    return {
      name: "",
      mode: "collaborative",
      sessionCapMins: 90,
      travelPaddingMins: 15,
      bufferPct: 12,
      preferredStudyTime: "evening",
      nudgeCountToday: 0,
      nudgeCapDaily: 1,
      consecutiveDeclines: 0,
      hasCompletedOnboarding: false,
      activeJourneyStage: 1,
      theme: "warm",
      isDarkMode: false,
      weeklyPlanningDay: "Sun",
      weeklyPlanningTime: "14:00",
      weeklyPlanningEnabled: true,
      shiftScheduleType: "static",
      shiftLeadTimeWeeks: 2
    };
  });

  const [courses, setCourses] = useState<Course[]>(() => {
    if (typeof window !== "undefined") {
      const onboarded = localStorage.getItem("allearna_onboarding_completed");
      if (onboarded) {
        return [
          { id: "c1", name: "CS 201: Data Structures", code: "CS 201", color: "indigo", badgeLabel: "CS201" },
          { id: "c2", name: "BIO 110: Cellular Biology", code: "BIO 110", color: "emerald", badgeLabel: "BIO110" },
          { id: "c3", name: "WRIT 102: Academic Research", code: "WRIT 102", color: "amber", badgeLabel: "WRIT" }
        ];
      }
    }
    return [];
  });

  const [commitments, setCommitments] = useState<FixedCommitment[]>(() => {
    if (typeof window !== "undefined") {
      const onboarded = localStorage.getItem("allearna_onboarding_completed");
      if (onboarded) {
        return [
          {
            id: "fc-1",
            title: "Campus Job / Barista Shift",
            dayOfWeek: "Mon",
            startTime: "16:00",
            endTime: "20:00",
            travelPaddingMinutes: 15,
            locked: true,
            category: "job"
          },
          {
            id: "fc-2",
            title: "Campus Job / Barista Shift",
            dayOfWeek: "Wed",
            startTime: "16:00",
            endTime: "20:00",
            travelPaddingMinutes: 15,
            locked: true,
            category: "job"
          },
          {
            id: "fc-3",
            title: "CS 201 Lecture",
            dayOfWeek: "Tue",
            startTime: "10:00",
            endTime: "11:30",
            travelPaddingMinutes: 15,
            locked: true,
            category: "class"
          },
          {
            id: "fc-4",
            title: "CS 201 Lecture",
            dayOfWeek: "Thu",
            startTime: "10:00",
            endTime: "11:30",
            travelPaddingMinutes: 15,
            locked: true,
            category: "class"
          }
        ];
      }
    }
    return [];
  });

  const [assignments, setAssignments] = useState<Assignment[]>(() => {
    if (typeof window !== "undefined") {
      const onboarded = localStorage.getItem("allearna_onboarding_completed");
      if (onboarded) {
        return [
          {
            id: "as-1",
            courseId: "c2",
            title: "Biology Lab Report: Cellular Respiration",
            dueDate: "2026-10-23",
            dueDay: "Fri",
            dueTime: "23:59",
            estimatedTotalMins: 270,
            status: "scheduled",
            steps: [
              { id: "s1-1", assignmentId: "as-1", title: "Analyze and plot raw spectrophotometer data", estimatedMins: 60, status: "done", actualTimeCheck: "about", order: 1 },
              { id: "s1-2", assignmentId: "as-1", title: "Draft Methods and Materials sections", estimatedMins: 75, status: "todo", order: 2 },
              { id: "s1-3", assignmentId: "as-1", title: "Write Results, Discussion & Error Analysis", estimatedMins: 90, status: "todo", order: 3 },
              { id: "s1-4", assignmentId: "as-1", title: "Review lab rubric and format citations", estimatedMins: 45, status: "todo", order: 4 }
            ]
          },
          {
            id: "as-2",
            courseId: "c1",
            title: "CS 201 Midterm Study: Trees & Graphs",
            dueDate: "2026-10-22",
            dueDay: "Thu",
            dueTime: "10:00",
            estimatedTotalMins: 210,
            status: "scheduled",
            steps: [
              { id: "s2-1", assignmentId: "as-2", title: "Review Binary Search Tree traversal algorithms", estimatedMins: 60, status: "done", actualTimeCheck: "about", order: 1 },
              { id: "s2-2", assignmentId: "as-2", title: "Solve practice problems: BFS, DFS & Dijkstra", estimatedMins: 90, status: "todo", order: 2 },
              { id: "s2-3", assignmentId: "as-2", title: "Self-timed practice exam under exam conditions", estimatedMins: 60, status: "todo", order: 3 }
            ]
          }
        ];
      }
    }
    return [];
  });

  const [studyBlocks, setStudyBlocks] = useState<StudyBlock[]>(() => {
    if (typeof window !== "undefined") {
      const onboarded = localStorage.getItem("allearna_onboarding_completed");
      if (onboarded) {
        return [
          {
            id: "sb-1",
            assignmentId: "as-2",
            stepId: "s2-2",
            title: "CS 201: Practice BFS/DFS Problems",
            courseId: "c1",
            dayOfWeek: "Tue",
            startTime: "14:00",
            endTime: "15:30",
            durationMins: 90
          },
          {
            id: "sb-2",
            assignmentId: "as-1",
            stepId: "s1-2",
            title: "Bio Lab: Draft Methods & Materials",
            courseId: "c2",
            dayOfWeek: "Wed",
            startTime: "13:00",
            endTime: "14:15",
            durationMins: 75
          },
          {
            id: "sb-rest",
            title: "Protected Rest / Downtime",
            dayOfWeek: "Sun",
            startTime: "09:00",
            endTime: "21:00",
            durationMins: 720,
            isProtectedRest: true
          }
        ];
      }
    }
    return [];
  });

  // 2. Navigation State: Dedicated Tabs to eliminate clutter
  const [mainTab, setMainTab] = useState<"coach" | "schedule" | "tasks">("coach");
  const [coachSidePane, setCoachSidePane] = useState<"none" | "schedule" | "tasks" | "both">("none");
  const [activePage, setActivePage] = useState<"dashboard" | "focus">("dashboard");

  // Notifications & Reminders System
  const [activeNotification, setActiveNotification] = useState<{
    id: string;
    title: string;
    message: string;
    blockId?: string;
  } | null>(null);

  // Modals State
  const [pendingDiff, setPendingDiff] = useState<PlanDiffPreviewData | null>(null);
  const [isPrivacyOpen, setIsPrivacyOpen] = useState(false);
  const [isSyllabusOpen, setIsSyllabusOpen] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [isOnboardingOpen, setIsOnboardingOpen] = useState(false);
  const [isAdjustOpen, setIsAdjustOpen] = useState(false);
  const [isReflectOpen, setIsReflectOpen] = useState(false);
  const [isCoachLoading, setIsCoachLoading] = useState(false);

  // Customization Form State
  const [newCourseName, setNewCourseName] = useState("");
  const [newCourseCode, setNewCourseCode] = useState("");
  const [newCourseColor, setNewCourseColor] = useState("indigo");
  const [newCommTitle, setNewCommTitle] = useState("");
  const [newCommDay, setNewCommDay] = useState<any>("Tue");
  const [newCommStart, setNewCommStart] = useState("14:00");
  const [newCommEnd, setNewCommEnd] = useState("17:00");
  const [newCommTravel, setNewCommTravel] = useState(15);
  const [newCommCat, setNewCommCat] = useState<"job" | "class" | "obligation">("class");

  // Theme effect
  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.setAttribute("data-theme", currentTheme);
      if (isDarkMode) {
        document.documentElement.classList.add("dark");
      } else {
        document.documentElement.classList.remove("dark");
      }
    }
  }, [currentTheme, isDarkMode]);

  // 3. Conversation Messages Stream
  const [messages, setMessages] = useState<CoachMessage[]>(() => {
    return [
      {
        id: "msg-1",
        sender: "coach",
        text: "Hello! I'm AIlearna, your AI collegiate time-management and executive functioning coach. I'm here to help you deconstruct assignments, protect your locked commitments, and keep study sessions paced and manageable. How can I help you organize your week?",
        timestamp: "Just now",
        reasoning: "Initialized AIlearna coaching environment. Ready to scaffold student autonomy without pressure.",
        whyExplanation: "Treating work shifts and classes as immutable anchors prevents creating fragile, over-ambitious study plans.",
        actions: [
          { id: "act-1", label: "Draft my weekly plan", variant: "primary" },
          { id: "act-2", label: "Start a focus session", variant: "secondary" },
          { id: "act-3", label: "Break down an assignment", variant: "subtle" }
        ]
      }
    ];
  });

  // Auto-save student data per Google account whenever state changes
  useEffect(() => {
    if (!googleUser || !googleUser.email || typeof window === "undefined") return;
    const userData = {
      profile,
      courses,
      commitments,
      assignments,
      studyBlocks,
      messages
    };
    try {
      localStorage.setItem(`ailearna_userdata_${googleUser.email}`, JSON.stringify(userData));
    } catch (err) {
      console.error("Failed to persist user data:", err);
    }
  }, [googleUser, profile, courses, commitments, assignments, studyBlocks, messages]);

  // Restore Google user session on mount
  useEffect(() => {
    if (typeof window === "undefined") return;
    const savedUserStr = localStorage.getItem("ailearna_active_google_user");
    if (savedUserStr) {
      try {
        const savedUser: GoogleUserProfile = JSON.parse(savedUserStr);
        setGoogleUser(savedUser);
        const savedDataStr = localStorage.getItem(`ailearna_userdata_${savedUser.email}`);
        if (savedDataStr) {
          const savedData = JSON.parse(savedDataStr);
          if (savedData.profile) setProfile(savedData.profile);
          if (savedData.courses) setCourses(savedData.courses);
          if (savedData.commitments) setCommitments(savedData.commitments);
          if (savedData.assignments) setAssignments(savedData.assignments);
          if (savedData.studyBlocks) setStudyBlocks(savedData.studyBlocks);
          if (savedData.messages) setMessages(savedData.messages);
        } else {
          setProfile((prev) => ({ ...prev, name: savedUser.name, googleProfile: savedUser }));
        }
      } catch (e) {
        console.error("Error restoring Google user session:", e);
      }
    }
  }, []);

  // Sync Google Calendar events into fixed commitments
  const handleSyncGoogleCalendar = async (range?: { timeMin?: string; timeMax?: string; monthName?: string }) => {
    setIsSyncingGoogle(true);
    try {
      let timeMin = range?.timeMin;
      let timeMax = range?.timeMax;
      if (!timeMin || !timeMax) {
        const now = new Date();
        timeMin = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
        timeMax = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59).toISOString();
      }
      const token = googleUser?.accessToken || "";
      const res = await fetch(
        `/api/google/calendar?timeMin=${encodeURIComponent(timeMin)}&timeMax=${encodeURIComponent(timeMax)}&token=${encodeURIComponent(token)}`
      );
      const data = await res.json();
      if (data.items && Array.isArray(data.items)) {
        const daysShort = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
        const newGCalCommitments: FixedCommitment[] = data.items.map((item: any) => {
          let startTime = item.startTime;
          let endTime = item.endTime;
          let dayOfWeek = item.dayOfWeek;
          let monthDate = item.monthDate;

          if (item.start?.dateTime) {
            const startDate = new Date(item.start.dateTime);
            dayOfWeek = daysShort[startDate.getDay()];
            const hours = String(startDate.getHours()).padStart(2, "0");
            const mins = String(startDate.getMinutes()).padStart(2, "0");
            startTime = `${hours}:${mins}`;

            const y = startDate.getFullYear();
            const m = String(startDate.getMonth() + 1).padStart(2, "0");
            const d = String(startDate.getDate()).padStart(2, "0");
            monthDate = `${y}-${m}-${d}`;
          }

          if (item.end?.dateTime) {
            const endDate = new Date(item.end.dateTime);
            const hours = String(endDate.getHours()).padStart(2, "0");
            const mins = String(endDate.getMinutes()).padStart(2, "0");
            endTime = `${hours}:${mins}`;
          }

          return {
            id: `gcal-${item.id || Math.random().toString(36).substring(2, 9)}`,
            title: item.summary || "Google Calendar Event",
            dayOfWeek: (dayOfWeek as any) || "Mon",
            monthDate: monthDate,
            startTime: startTime || "09:00",
            endTime: endTime || "10:00",
            travelPaddingMinutes: 15,
            locked: true,
            category: (item.category as any) || "obligation",
            isGoogleCalendarEvent: true
          };
        });

        setCommitments((prev) => {
          const manualOnly = prev.filter((c) => !c.isGoogleCalendarEvent);
          return [...manualOnly, ...newGCalCommitments];
        });
        setSyncedGCalCount(newGCalCommitments.length);
        showToast(
          `Synced ${newGCalCommitments.length} Google Calendar events${range?.monthName ? ` for ${range.monthName}` : ""}.`
        );

        setMessages((prev) => [
          ...prev,
          {
            id: `msg-gcal-${Date.now()}`,
            sender: "coach",
            text: `📅 Synchronized ${newGCalCommitments.length} Google Calendar events${range?.monthName ? ` for ${range.monthName}` : ""} into your locked schedule. Your study blocks will be placed safely around these anchors!`,
            timestamp: "Just now",
            reasoning: `Imported ${newGCalCommitments.length} external calendar events as immutable time anchors.`,
            whyExplanation: "Treating external calendar commitments as locked blocks prevents schedule conflicts and academic overload."
          }
        ]);
      }
    } catch (err) {
      console.error("Google Calendar sync failed:", err);
      showToast("Failed to sync with Google Calendar.");
    } finally {
      setIsSyncingGoogle(false);
    }
  };

  // Google SSO login success handler
  const handleGoogleSignInSuccess = (user: GoogleUserProfile) => {
    setGoogleUser(user);
    if (typeof window !== "undefined") {
      localStorage.setItem("ailearna_active_google_user", JSON.stringify(user));
    }

    // Auto-assign student name from Google SSO without requiring manual entry in onboarding
    setProfile((prev) => ({
      ...prev,
      name: user.name,
      googleProfile: user
    }));

    // Account-based persistence: restore user data if saved previously
    if (typeof window !== "undefined") {
      const savedDataStr = localStorage.getItem(`ailearna_userdata_${user.email}`);
      if (savedDataStr) {
        try {
          const savedData = JSON.parse(savedDataStr);
          if (savedData.profile) setProfile(savedData.profile);
          if (savedData.courses) setCourses(savedData.courses);
          if (savedData.commitments) setCommitments(savedData.commitments);
          if (savedData.assignments) setAssignments(savedData.assignments);
          if (savedData.studyBlocks) setStudyBlocks(savedData.studyBlocks);
          if (savedData.messages) setMessages(savedData.messages);
        } catch (e) {
          console.error("Error restoring user data:", e);
        }
      }
    }

    showToast(`Welcome, ${user.name}! Signed in with Google.`);

    // Automatically trigger calendar sync so events appear immediately
    setTimeout(() => {
      handleSyncGoogleCalendar();
    }, 300);
  };

  // Google Sign Out handler
  const handleGoogleSignOut = () => {
    setGoogleUser(null);
    setSyncedGCalCount(0);
    if (typeof window !== "undefined") {
      localStorage.removeItem("ailearna_active_google_user");
    }
    setProfile((prev) => ({
      ...prev,
      googleProfile: undefined
    }));
    setCommitments((prev) => prev.filter((c) => !c.isGoogleCalendarEvent));
    showToast("Signed out of Google account.");
  };

  // Google SSO login simulator (legacy fallback)
  const handleGoogleSignIn = async () => {
    setIsGoogleAuthModalOpen(true);
  };

  // Automatically trigger onboarding wizard for first-time visitors
  useEffect(() => {
    if (typeof window !== "undefined") {
      const onboarded = localStorage.getItem("allearna_onboarding_completed");
      if (!onboarded) {
        setIsOnboardingOpen(true);
      }
    }
  }, []);

  // Periodic Reminder / Study Block notification check
  useEffect(() => {
    const checkScheduleReminders = () => {
      const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
      const now = new Date();
      const currentDay = days[now.getDay()];
      const currentMins = now.getHours() * 60 + now.getMinutes();

      // Find any study block starting within 15 minutes or currently ongoing
      const upcomingBlock = studyBlocks.find((b) => {
        if (b.isProtectedRest) return false;
        if (b.dayOfWeek !== currentDay) return false;
        const startMins = timeToMinutes(b.startTime);
        return currentMins >= startMins - 15 && currentMins <= startMins + 15;
      });

      if (upcomingBlock && (!activeNotification || activeNotification.blockId !== upcomingBlock.id)) {
        setActiveNotification({
          id: `notif-${upcomingBlock.id}`,
          title: `Study Session: ${upcomingBlock.title}`,
          message: `Scheduled today from ${upcomingBlock.startTime} to ${upcomingBlock.endTime} (${upcomingBlock.durationMins}m). Ready to focus?`,
          blockId: upcomingBlock.id
        });
      }
    };

    const interval = setInterval(checkScheduleReminders, 60000);
    return () => clearInterval(interval);
  }, [studyBlocks, activeNotification]);

  // Handle Mode Switch
  const handleSwitchMode = (newMode: CoachMode) => {
    setProfile((prev) => ({ ...prev, mode: newMode }));
    setMessages((prev) => [
      ...prev,
      {
        id: `msg-${Date.now()}`,
        sender: "coach",
        text: `Switched to ${newMode === "collaborative" ? "Collaborative" : "Student-Led"} Mode. ${
          newMode === "collaborative"
            ? "I'll draft suggestions, breakdowns, and estimates for your review and approval."
            : "You author your own time blocks, and I'll audit them for pacing, missing travel padding, and burnout risks."
        }`,
        timestamp: "Just now",
        reasoning: `Updated student mode to ${newMode}. Adapting coaching posture accordingly.`,
        whyExplanation: "Matching coaching style to student self-regulation stage fosters long-term autonomy."
      }
    ]);
  };

  // Step 3: Trigger Deterministic Weekly Plan Draft
  const handleTriggerWeeklyPlan = () => {
    setProfile((prev) => ({ ...prev, activeJourneyStage: 3 }));
    const uncompletedSteps: { step: any; assignmentTitle: string; courseId: string; dueDay: any }[] = [];
    assignments.forEach((as) => {
      as.steps
        .filter((st) => st.status !== "done")
        .forEach((st) => {
          uncompletedSteps.push({
            step: st,
            assignmentTitle: as.title,
            courseId: as.courseId,
            dueDay: as.dueDay
          });
        });
    });

    const restBlocks = studyBlocks.filter((b) => b.isProtectedRest);
    const { scheduledBlocks, overloadWarning } = generateDeterministicSchedule(
      uncompletedSteps,
      commitments,
      restBlocks,
      profile.sessionCapMins,
      profile.preferredStudyTime
    );

    const diffs = scheduledBlocks
      .filter((b) => !b.isProtectedRest)
      .map((b) => ({
        id: `diff-${b.id}`,
        type: "add" as const,
        block: b,
        reason: `Scheduled during your ${profile.preferredStudyTime} focus window (capped at ${profile.sessionCapMins}m)`
      }));

    setPendingDiff({
      id: `plan-${Date.now()}`,
      title: "Proposed Weekly Study Schedule",
      summary: `I've mapped out ${diffs.length} study sessions for your upcoming assignments. You can adjust the days and times below before approving.`,
      diffs,
      proposedBlocks: scheduledBlocks,
      overloadWarning
    });
  };

  // Plan Diff Approval Gate: Supports user-customized adjustments from modal
  const handleApprovePlanDiff = (adjustedBlocks?: StudyBlock[]) => {
    if (!pendingDiff) return;
    const finalBlocks = adjustedBlocks || pendingDiff.proposedBlocks;
    setStudyBlocks(finalBlocks);
    setMessages((prev) => [
      ...prev,
      {
        id: `msg-${Date.now()}`,
        sender: "coach",
        text: `Plan approved and applied to your calendar! Remember, these times are flexible estimates—you can adjust them anytime as your week unfolds.`,
        timestamp: "Just now",
        reasoning: "Student reviewed and approved plan diff preview. Applied blocks to calendar.",
        whyExplanation: "Human-in-the-loop approval guarantees that the AI never silently modifies your calendar."
      }
    ]);
    setPendingDiff(null);
  };

  // Student-Led Mode Coach Review Trigger (Deeply personalized with Profile & Assignments)
  const handleTriggerStudentLedReview = async () => {
    try {
      const res = await fetch("/api/coach/review-plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          blocks: studyBlocks,
          commitments,
          assignments,
          studentProfile: profile,
          sessionCapMins: profile.sessionCapMins,
          mode: profile.mode
        })
      });
      const data = await res.json();

      let text = `📋 Coach Plan Review:\n${data.summary}\n`;
      if (data.issues && data.issues.length > 0) {
        text += `\nIdentified Friction Points:\n` + data.issues.map((i: string) => `• ${i}`).join("\n");
      }
      if (data.suggestions && data.suggestions.length > 0) {
        text += `\n\nSuggestions:\n` + data.suggestions.map((s: string) => `💡 ${s}`).join("\n");
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `msg-${Date.now()}`,
          sender: "coach",
          text,
          timestamp: "Just now",
          reasoning: "Audited calendar for session caps (>90m), travel padding collisions, and assignment deadline coverage.",
          whyExplanation: "In Student-led mode, the coach checks for session caps and missing travel padding without overriding your authoring choices."
        }
      ]);
    } catch (e) {
      console.error(e);
    }
  };

  // Request AI Task Breakdown Trigger with Clarification inputs
  const handleRequestBreakdown = async (assignmentId: string, showMe: boolean, clarifyingAnswers?: string) => {
    setProfile((prev) => ({ ...prev, activeJourneyStage: 2 }));
    const target = assignments.find((a) => a.id === assignmentId);
    if (!target) return;

    try {
      const res = await fetch("/api/coach/breakdown", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          assignmentTitle: target.title,
          courseName: courses.find((c) => c.id === target.courseId)?.name || target.category,
          totalHours: Math.round(target.estimatedTotalMins / 60),
          mode: profile.mode,
          showMeRequested: showMe,
          clarifyingAnswers
        })
      });
      const data = await res.json();

      if (data.steps) {
        setAssignments((prev) =>
          prev.map((a) =>
            a.id === assignmentId ? { ...a, steps: data.steps } : a
          )
        );
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `msg-${Date.now()}`,
          sender: "coach",
          text: `🎯 Tailored Breakdown for "${target.title}":\n${data.coachingAdvice}`,
          timestamp: "Just now",
          reasoning: `Deconstructed "${target.title}" into discipline-specific micro-steps with individual duration estimates.`,
          whyExplanation: data.whyExplanation
        }
      ]);
    } catch (e) {
      console.error(e);
    }
  };

  // Toggle Step Done & Time Check
  const handleToggleStepDone = (stepId: string) => {
    setAssignments((prev) =>
      prev.map((a) => ({
        ...a,
        steps: a.steps.map((s) =>
          s.id === stepId
            ? { ...s, status: s.status === "done" ? "todo" : "done" }
            : s
        )
      }))
    );
  };

  const handleRecordTimeCheck = (stepId: string, check: "less" | "about" | "more") => {
    setAssignments((prev) =>
      prev.map((a) => ({
        ...a,
        steps: a.steps.map((s) =>
          s.id === stepId ? { ...s, actualTimeCheck: check } : s
        )
      }))
    );
    setMessages((prev) => [
      ...prev,
      {
        id: `msg-${Date.now()}`,
        sender: "coach",
        text: `Logged actual time check: took "${check}" than planned. We'll use this variance to calibrate upcoming study blocks!`,
        timestamp: "Just now",
        reasoning: `Recorded actual vs planned variance ("${check}"). Feeding calibration engine.`,
        whyExplanation: "Tracking variance between estimated and actual time builds accurate self-calibration."
      }
    ]);
  };

  // Human-in-the-Loop Action Approvals from Coach Chat
  const handleApproveAgenticAction = (msgId: string, action: AgenticActionPayload) => {
    if (action.type === "clear_schedule") {
      // Clear only study blocks, preserve locked commitments & rest
      setStudyBlocks((prev) => prev.filter((b) => b.isProtectedRest));
      setMessages((prev) => [
        ...prev,
        {
          id: `msg-${Date.now()}`,
          sender: "coach",
          text: "I've cleared all scheduled study blocks from your calendar. Your classes, work shifts, and protected downtime remain safe. When you're ready to rebuild your week, just let me know!",
          timestamp: "Just now",
          reasoning: "User approved clear_schedule action. All study blocks purged while protecting fixed obligations.",
          whyExplanation: "Student agency requires explicit approval before destructive calendar changes take effect."
        }
      ]);
    } else if (action.type === "add_study_block" && action.data?.studyBlock) {
      const sb = action.data.studyBlock;
      const newBlock: StudyBlock = {
        id: `sb-agentic-${Date.now()}`,
        title: sb.title || "Study Session",
        courseId: sb.courseId || courses[0]?.id || "c1",
        dayOfWeek: sb.dayOfWeek || "Wed",
        startTime: sb.startTime || "14:00",
        endTime: sb.endTime || "15:30",
        durationMins: sb.durationMins || 90,
        isProtectedRest: false
      };
      setStudyBlocks((prev) => [...prev, newBlock]);
    } else if (action.type === "add_assignment" && action.data?.assignment) {
      const as = action.data.assignment;
      const newAsId = `as-agentic-${Date.now()}`;
      const newSteps = (as.steps && as.steps.length > 0)
        ? as.steps.map((st: any, idx: number) => ({
            id: `st-agentic-${Date.now()}-${idx + 1}`,
            assignmentId: newAsId,
            title: st.title || `Micro-step ${idx + 1}`,
            estimatedMins: st.estimatedMins || 45,
            status: "todo" as const,
            order: idx + 1
          }))
        : [
            { id: `st-agentic-${Date.now()}-1`, assignmentId: newAsId, title: "Review guidelines & prompt", estimatedMins: 30, status: "todo" as const, order: 1 },
            { id: `st-agentic-${Date.now()}-2`, assignmentId: newAsId, title: "Core work execution", estimatedMins: 60, status: "todo" as const, order: 2 },
            { id: `st-agentic-${Date.now()}-3`, assignmentId: newAsId, title: "Proofread and submission verification", estimatedMins: 30, status: "todo" as const, order: 3 }
          ];
      const newAssignment: Assignment = {
        id: newAsId,
        courseId: as.courseId || courses[0]?.id || "c1",
        title: as.title || "New Task",
        dueDate: as.dueDate || "2026-10-23",
        dueDay: as.dueDay || "Fri",
        dueTime: "23:59",
        estimatedTotalMins: newSteps.reduce((acc: number, s: any) => acc + s.estimatedMins, 0),
        status: "scheduled",
        steps: newSteps,
        category: as.category || "course",
        ifThenPlan: as.ifThenPlan
      };
      setAssignments((prev) => [...prev, newAssignment]);
    }

    // Mark message action as applied
    setMessages((prev) =>
      prev.map((m) => (m.id === msgId ? { ...m, isActionApplied: true } : m))
    );
  };

  const handleDismissAgenticAction = (msgId: string) => {
    setMessages((prev) =>
      prev.map((m) =>
        m.id === msgId
          ? { ...m, agenticAction: undefined, text: m.text + "\n\n(Action proposal dismissed)" }
          : m
      )
    );
  };

  // Chat message submission
  const handleSendMessage = async (text: string) => {
    const userMsg: CoachMessage = {
      id: `usr-${Date.now()}`,
      sender: "student",
      text,
      timestamp: "Just now"
    };
    setMessages((prev) => [...prev, userMsg]);

    const lower = text.toLowerCase();
    if (lower === "draft my week" || lower === "draft weekly plan" || lower.includes("draft my weekly plan")) {
      handleTriggerWeeklyPlan();
      return;
    }

    if (lower.includes("fast forward") || lower.includes("adjust") || lower === "simulate schedule shift") {
      setIsAdjustOpen(true);
      return;
    }

    if (lower.includes("focus") || lower.includes("timer") || lower.includes("do work") || lower.includes("focus session")) {
      setActivePage("focus");
      return;
    }

    if (lower.includes("reflect") || lower.includes("retrospective")) {
      setIsReflectOpen(true);
      return;
    }

    // Call fast chat API
    setIsCoachLoading(true);
    try {
      const res = await fetch("/api/coach/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: text,
          conversationHistory: messages.slice(-6).map((m) => ({ sender: m.sender, text: m.text })),
          studentProfile: profile,
          courses,
          commitments,
          assignments,
          studyBlocks
        })
      });

      const data = await res.json();

      setMessages((prev) => [
        ...prev,
        {
          id: `reply-${Date.now()}`,
          sender: "coach",
          text: data.reply || "I'm right here with you. Let's look at your schedule and make sure your workload stays manageable.",
          timestamp: "Just now",
          reasoning: data.reasoning,
          whyExplanation: data.whyExplanation,
          agenticAction: data.agenticAction,
          isActionApplied: false,
          actions: data.suggestedActions?.map((act: string, idx: number) => ({
            id: `act-${Date.now()}-${idx}`,
            label: act,
            variant: "primary"
          }))
        }
      ]);
    } catch (e) {
      console.error("Chat error:", e);
      setMessages((prev) => [
        ...prev,
        {
          id: `reply-err-${Date.now()}`,
          sender: "coach",
          text: "I heard you! Protecting your fixed commitments and keeping study blocks capped at 90 minutes is our top priority. Would you like to draft your weekly schedule or break down an assignment?",
          timestamp: "Just now",
          reasoning: "Network fallback: Prioritizing student psychological safety and workload pacing.",
          whyExplanation: "Reflective pacing keeps academic goals realistic."
        }
      ]);
    } finally {
      setIsCoachLoading(false);
    }
  };

  // Syllabus import confirmation
  const handleConfirmCandidates = (confirmedCandidates: SyllabusCandidateItem[]) => {
    const newAssignments: Assignment[] = confirmedCandidates.map((c, idx) => ({
      id: `as-import-${Date.now()}-${idx}`,
      courseId: courses[0]?.id || "c1",
      title: c.title,
      dueDate: c.dueDate,
      dueDay: "Fri",
      dueTime: c.dueTime || "23:59",
      estimatedTotalMins: (c.estimatedHours || 3) * 60,
      status: "scoping",
      sourceLine: c.sourceLine,
      steps: [
        { id: `st-${Date.now()}-1`, assignmentId: `as-import-${Date.now()}-${idx}`, title: "Gather source materials and read assignment prompt", estimatedMins: 45, status: "todo", order: 1 },
        { id: `st-${Date.now()}-2`, assignmentId: `as-import-${Date.now()}-${idx}`, title: "Draft main components and outline", estimatedMins: 90, status: "todo", order: 2 },
        { id: `st-${Date.now()}-3`, assignmentId: `as-import-${Date.now()}-${idx}`, title: "Final proofreading and submission check", estimatedMins: 45, status: "todo", order: 3 }
      ]
    }));

    setAssignments((prev) => [...prev, ...newAssignments]);
    setIsSyllabusOpen(false);

    setMessages((prev) => [
      ...prev,
      {
        id: `msg-${Date.now()}`,
        sender: "coach",
        text: `📄 Extracted ${newAssignments.length} new milestone(s) from your syllabus with tailored micro-steps. Ready to slot them into your weekly plan!`,
        timestamp: "Just now",
        reasoning: "Integrated confirmed syllabus milestones into active assignment backlog.",
        whyExplanation: "Parsing syllabi into structured micro-steps eliminates ambiguity around project scale."
      }
    ]);
  };

  // Onboarding completion handler
  const handleOnboardingComplete = (data: {
    profile: StudentProfile;
    courses: Course[];
    commitments: FixedCommitment[];
  }) => {
    if (typeof window !== "undefined") {
      localStorage.setItem("ailearna_onboarding_completed", "true");
      localStorage.setItem("allearna_onboarding_completed", "true");
    }
    setProfile(data.profile);
    setCourses(data.courses);
    setCommitments(data.commitments);
    setIsOnboardingOpen(false);

    setMessages([
      {
        id: `msg-onboard-${Date.now()}`,
        sender: "coach",
        text: `Welcome aboard, ${data.profile.name}! Your profile is set up in ${data.profile.mode === "collaborative" ? "Collaborative" : "Student-Led"} Mode with ${data.courses.length} courses and ${data.commitments.length} fixed life commitments. Let's break down your tasks or draft your first weekly plan!`,
        timestamp: "Just now",
        reasoning: `Onboarding completed for ${data.profile.name}. Focus window: ${data.profile.preferredStudyTime}.`,
        whyExplanation: "Personalizing coaching around actual life constraints builds trust and adherence.",
        actions: [
          { id: "act-onboard-1", label: "Draft my weekly plan", variant: "primary" },
          { id: "act-onboard-2", label: "Import syllabus", variant: "secondary" }
        ]
      }
    ]);
  };

  return (
    <div className="flex flex-col h-screen max-h-screen bg-[#FAF7F2] text-[#242B35] overflow-hidden font-sans">
      {/* Top Application Bar */}
      <header className="h-14 bg-white/95 backdrop-blur-md border-b border-[#EFE8DF] px-5 flex items-center justify-between shrink-0 shadow-2xs z-10">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-2xl bg-gradient-to-br from-[#D96B43] to-[#C85A32] flex items-center justify-center text-white font-bold text-sm shadow-sm shadow-[#D96B43]/20">
            <GraduationCap className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-[#242B35] font-garamond flex items-center gap-2">
              AIlearna <span className="text-[10px] font-sans font-semibold px-2 py-0.5 rounded-full bg-[#FDF3E3] text-[#B87A14] border border-[#F2DEBF]">Collegiate Coach</span>
            </h1>
          </div>
        </div>

        {/* Student Context Status Pill & Google SSO Button */}
        <div className="flex items-center gap-2">
          {googleUser ? (
            <button
              onClick={() => setIsGoogleAuthModalOpen(true)}
              className="flex items-center gap-2 px-3 py-1 bg-[#F5F0E8] border border-[#EFE8DF] rounded-2xl text-xs text-[#242B35] hover:bg-[#EFE8DF] transition cursor-pointer"
              title="Manage Google Account & Calendar Sync"
            >
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="font-semibold">{googleUser.name}</span>
              {syncedGCalCount > 0 && (
                <span className="text-[10px] bg-emerald-100 text-emerald-800 px-1.5 py-0.2 rounded-full font-medium">
                  {syncedGCalCount} cal events
                </span>
              )}
            </button>
          ) : (
            <button
              onClick={() => setIsGoogleAuthModalOpen(true)}
              className="flex items-center gap-1.5 px-2.5 py-1 text-xs border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 rounded-xl transition font-medium shadow-2xs"
              title="Sign in with Google"
            >
              <svg className="w-3.5 h-3.5" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/>
              </svg>
              <span>Google Sign-In</span>
            </button>
          )}

          <div className="hidden md:flex items-center gap-2 px-3 py-1 bg-[#F5F0E8] border border-[#EFE8DF] rounded-2xl text-xs text-[#242B35]">
            <Coffee className="w-3.5 h-3.5 text-[#D96B43]" />
            <span>Student: <strong>{profile.name || "Student"}</strong></span>
            <span className="text-[#EFE8DF]">•</span>
            <span className="capitalize">{profile.mode === "collaborative" ? "Collaborative" : "Student-Led"}</span>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2">
          {/* Start Focus Session Button */}
          <button
            onClick={() => setActivePage("focus")}
            className="flex items-center gap-1.5 text-xs px-3.5 py-1.5 bg-[#D96B43] hover:bg-[#C85A32] text-white rounded-2xl font-bold shadow-xs shadow-[#D96B43]/25 transition"
            title="Open dedicated focus work session with timer and checklist"
          >
            <Zap className="w-3.5 h-3.5 fill-current" />
            <span>Start Focus Session</span>
          </button>

          {/* Adjust Schedule Button */}
          <button
            onClick={() => setIsAdjustOpen(true)}
            className="flex items-center gap-1.5 text-xs px-3 py-1.5 bg-white hover:bg-[#F3EDE2] text-[#242B35] border border-[#EFE8DF] rounded-2xl font-semibold transition"
            title="Adjust schedule when work shifts or sickness happen"
          >
            <RotateCcw className="w-3.5 h-3.5 text-[#D96B43]" />
            <span className="hidden sm:inline">Adjust Schedule</span>
          </button>

          {/* End of Week Reflection Button */}
          <button
            onClick={() => setIsReflectOpen(true)}
            className="flex items-center gap-1.5 text-xs px-3 py-1.5 bg-white hover:bg-[#F3EDE2] text-[#242B35] border border-[#EFE8DF] rounded-2xl font-semibold transition"
            title="End of week review, calibration, and rest celebration"
          >
            <Compass className="w-3.5 h-3.5 text-[#4A8282]" />
            <span className="hidden lg:inline">End of Week Reflection</span>
          </button>

          {/* Profile & Life Commitments Modal */}
          <button
            onClick={() => setIsProfileModalOpen(true)}
            className="flex items-center gap-1.5 text-xs px-2.5 py-1.5 bg-white hover:bg-[#F3EDE2] text-[#6B7280] hover:text-[#242B35] border border-[#EFE8DF] rounded-2xl font-medium transition"
            title="Edit student name, courses, or work shifts"
          >
            <Settings className="w-3.5 h-3.5 text-[#6B7280]" />
            <span className="hidden xl:inline">Profile & Shifts</span>
          </button>

          {/* Privacy Hub Button */}
          <button
            onClick={() => setIsPrivacyOpen(true)}
            className="flex items-center gap-1.5 text-xs px-2.5 py-1.5 bg-[#F0F7F5] text-[#4A8282] hover:bg-[#E2F0EC] border border-[#D5EAE5] rounded-2xl font-medium transition"
            title="View student privacy and data controls"
          >
            <Shield className="w-3.5 h-3.5" />
            <span className="hidden xl:inline">Privacy</span>
          </button>
        </div>
      </header>

      {/* Real-time Study Session Pop-up Reminder Banner */}
      {activeNotification && (
        <div className="bg-[#FDF3E3] border-b border-[#F2DEBF] px-5 py-2.5 flex items-center justify-between text-xs text-[#785340] animate-in slide-in-from-top duration-300 z-20">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-xl bg-[#E0A238]/20 flex items-center justify-center text-[#B87A14]">
              <Bell className="w-4 h-4 animate-bounce" />
            </div>
            <div>
              <span className="font-bold text-[#B87A14]">{activeNotification.title}</span>
              <p className="text-[11px] text-[#785340]">{activeNotification.message}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveNotification(null)}
              className="text-[11px] px-2.5 py-1 text-slate-500 hover:text-slate-700 font-semibold"
            >
              Dismiss
            </button>
            <button
              onClick={() => {
                setActiveNotification(null);
                setActivePage("focus");
              }}
              className="text-[11px] px-3 py-1 bg-[#D96B43] hover:bg-[#C85A32] text-white font-bold rounded-xl shadow-2xs transition"
            >
              Start Focus Session Now
            </button>
          </div>
        </div>
      )}

      {/* Main Content Area: Focus Page vs Dashboard */}
      {activePage === "focus" ? (
        <div className="flex-1 overflow-hidden">
          <FocusWorkPage
            assignments={assignments}
            studyBlocks={studyBlocks}
            onBackToDashboard={() => setActivePage("dashboard")}
            onToggleStepDone={handleToggleStepDone}
            onRecordTimeCheck={handleRecordTimeCheck}
            onSessionComplete={(mins, friction) => {
              setActivePage("dashboard");
              setMessages((prev) => [
                ...prev,
                {
                  id: `msg-focus-${Date.now()}`,
                  sender: "coach",
                  text: `🎉 Fantastic focus session! You logged ${mins} minutes of deep work (Note: "${friction}"). Your momentum is building!`,
                  timestamp: "Just now",
                  reasoning: `Recorded ${mins}m focus session. Energy check: ${friction}.`,
                  whyExplanation: "Acknowledging completed focus sessions strengthens dopamine pathways and makes starting easier next time."
                }
              ]);
            }}
          />
        </div>
      ) : (
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Tab Navigation Ribbon */}
          <div className="px-5 pt-3 pb-2 bg-[#FAF7F2] border-b border-[#EFE8DF] flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2 bg-[#EFE8DF]/60 p-1 rounded-2xl border border-[#EFE8DF] text-xs">
              <button
                onClick={() => setMainTab("coach")}
                className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl font-bold transition ${
                  mainTab === "coach"
                    ? "bg-white text-[#D96B43] shadow-xs"
                    : "text-slate-600 hover:text-[#242B35]"
                }`}
              >
                <MessageSquare className="w-4 h-4" />
                <span>AIlearna AI Coach</span>
              </button>

              <button
                onClick={() => setMainTab("schedule")}
                className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl font-bold transition ${
                  mainTab === "schedule"
                    ? "bg-white text-[#D96B43] shadow-xs"
                    : "text-slate-600 hover:text-[#242B35]"
                }`}
              >
                <Calendar className="w-4 h-4" />
                <span>Weekly Schedule</span>
              </button>

              <button
                onClick={() => setMainTab("tasks")}
                className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl font-bold transition ${
                  mainTab === "tasks"
                    ? "bg-white text-[#D96B43] shadow-xs"
                    : "text-slate-600 hover:text-[#242B35]"
                }`}
              >
                <Layers className="w-4 h-4" />
                <span>Tasks & Micro-Steps</span>
              </button>
            </div>

            {/* Quick Test Reminder Button */}
            <button
              onClick={() => {
                setActiveNotification({
                  id: `notif-test-${Date.now()}`,
                  title: "Study Block Arrived: Bio Lab Methods",
                  message: "Your 75-minute study window has arrived on Wednesday! Take a deep breath and start when ready."
                });
              }}
              className="text-[11px] px-2.5 py-1 text-slate-500 hover:text-slate-700 bg-white border border-[#EFE8DF] rounded-xl flex items-center gap-1 font-medium transition shadow-2xs"
              title="Test study session notification banner"
            >
              <Bell className="w-3 h-3 text-slate-400" />
              <span>Test Study Alert</span>
            </button>
          </div>

          {/* Tab Views */}
          <main className="flex-1 p-4 overflow-hidden">
            {mainTab === "coach" ? (
              <div className="h-full flex gap-4 overflow-hidden">
                {/* Main AI Coach Chat (Fills space or splits when side-pane is active) */}
                <div className={`h-full overflow-hidden transition-all duration-300 ${
                  coachSidePane === "none"
                    ? "w-full max-w-4xl mx-auto"
                    : coachSidePane === "both"
                    ? "w-1/3 min-w-[340px]"
                    : "flex-1"
                }`}>
                  <CoachChat
                    messages={messages}
                    profile={profile}
                    mode={profile.mode}
                    isLoading={isCoachLoading}
                    onSendMessage={handleSendMessage}
                    onTriggerWeeklyPlan={handleTriggerWeeklyPlan}
                    onFastForwardWeek={() => setIsAdjustOpen(true)}
                    onOpenSyllabusModal={() => setIsSyllabusOpen(true)}
                    onSwitchMode={handleSwitchMode}
                    activeSidePane={coachSidePane}
                    onToggleSidePane={setCoachSidePane}
                    onApproveAgenticAction={handleApproveAgenticAction}
                    onDismissAgenticAction={handleDismissAgenticAction}
                  />
                </div>

                {/* 3-Way Split Layout: Side-by-Side Calendar AND Tasks */}
                {coachSidePane === "both" && (
                  <>
                    <div className="w-1/3 min-w-[380px] h-full overflow-hidden flex flex-col border-l border-[#EFE8DF] pl-2">
                      <div className="flex items-center justify-between pb-1">
                        <span className="text-xs font-bold text-slate-700">Calendar (Week / Month)</span>
                      </div>
                      <div className="flex-1 overflow-hidden">
                        <WeeklyCalendar
                          commitments={commitments}
                          studyBlocks={studyBlocks}
                          courses={courses}
                          mode={profile.mode}
                          onAddBlockManually={(b) => setStudyBlocks((prev) => [...prev, b])}
                          onDeleteBlock={(id) => setStudyBlocks((prev) => prev.filter((b) => b.id !== id))}
                          onDeleteCommitment={(id) => setCommitments((prev) => prev.filter((c) => c.id !== id))}
                          onAddCommitment={(c) => setCommitments((prev) => [...prev, c])}
                          onTriggerStudentLedReview={handleTriggerStudentLedReview}
                          onSyncGoogleCalendar={handleSyncGoogleCalendar}
                          isSyncingGoogle={isSyncingGoogle}
                        />
                      </div>
                    </div>

                    <div className="w-1/3 min-w-[360px] h-full overflow-hidden flex flex-col border-l border-[#EFE8DF] pl-2">
                      <div className="flex items-center justify-between pb-1">
                        <span className="text-xs font-bold text-slate-700">Tasks & Micro-Steps</span>
                        <button
                          onClick={() => setCoachSidePane("none")}
                          className="p-1 hover:bg-[#EFE8DF] rounded-md text-slate-500"
                          title="Close split view"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                      <div className="flex-1 overflow-hidden">
                        <TaskBreakdownPanel
                          assignments={assignments}
                          courses={courses}
                          mode={profile.mode}
                          onToggleStepDone={handleToggleStepDone}
                          onRecordTimeCheck={handleRecordTimeCheck}
                          onRequestBreakdown={handleRequestBreakdown}
                          onAddNewAssignment={(as) => setAssignments((prev) => [...prev, as])}
                          onUpdateIfThenPlan={(asId, plan) =>
                            setAssignments((prev) =>
                              prev.map((a) => (a.id === asId ? { ...a, ifThenPlan: plan } : a))
                            )
                          }
                          onUpdateWOOPGoal={(asId, woop) =>
                            setAssignments((prev) =>
                              prev.map((a) => (a.id === asId ? { ...a, woop } : a))
                            )
                          }
                        />
                      </div>
                    </div>
                  </>
                )}

                {/* Side-by-Side Split View (Gemini Style) */}
                {coachSidePane === "schedule" && (
                  <div className="w-[520px] h-full overflow-hidden flex flex-col animate-in slide-in-from-right duration-200">
                    <div className="flex items-center justify-between pb-2">
                      <span className="text-xs font-bold text-slate-700">Side View: Weekly Calendar</span>
                      <button
                        onClick={() => setCoachSidePane("none")}
                        className="p-1 hover:bg-[#EFE8DF] rounded-md text-slate-500"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="flex-1 overflow-hidden">
                      <WeeklyCalendar
                        commitments={commitments}
                        studyBlocks={studyBlocks}
                        courses={courses}
                        mode={profile.mode}
                        onAddBlockManually={(b) => setStudyBlocks((prev) => [...prev, b])}
                        onDeleteBlock={(id) => setStudyBlocks((prev) => prev.filter((b) => b.id !== id))}
                        onDeleteCommitment={(id) => setCommitments((prev) => prev.filter((c) => c.id !== id))}
                        onAddCommitment={(c) => setCommitments((prev) => [...prev, c])}
                        onTriggerStudentLedReview={handleTriggerStudentLedReview}
                        onSyncGoogleCalendar={handleSyncGoogleCalendar}
                        isSyncingGoogle={isSyncingGoogle}
                      />
                    </div>
                  </div>
                )}

                {coachSidePane === "tasks" && (
                  <div className="w-[500px] h-full overflow-hidden flex flex-col animate-in slide-in-from-right duration-200">
                    <div className="flex items-center justify-between pb-2">
                      <span className="text-xs font-bold text-slate-700">Side View: Tasks & Steps</span>
                      <button
                        onClick={() => setCoachSidePane("none")}
                        className="p-1 hover:bg-[#EFE8DF] rounded-md text-slate-500"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="flex-1 overflow-hidden">
                      <TaskBreakdownPanel
                        assignments={assignments}
                        courses={courses}
                        mode={profile.mode}
                        onToggleStepDone={handleToggleStepDone}
                        onRecordTimeCheck={handleRecordTimeCheck}
                        onRequestBreakdown={handleRequestBreakdown}
                        onAddNewAssignment={(as) => setAssignments((prev) => [...prev, as])}
                        onUpdateIfThenPlan={(asId, plan) =>
                          setAssignments((prev) =>
                            prev.map((a) => (a.id === asId ? { ...a, ifThenPlan: plan } : a))
                          )
                        }
                        onUpdateWOOPGoal={(asId, woop) =>
                          setAssignments((prev) =>
                            prev.map((a) => (a.id === asId ? { ...a, woop } : a))
                          )
                        }
                      />
                    </div>
                  </div>
                )}
              </div>
            ) : mainTab === "schedule" ? (
              <div className="h-full max-w-6xl mx-auto overflow-hidden">
                <WeeklyCalendar
                  commitments={commitments}
                  studyBlocks={studyBlocks}
                  courses={courses}
                  mode={profile.mode}
                  onAddBlockManually={(b) => setStudyBlocks((prev) => [...prev, b])}
                  onDeleteBlock={(id) => setStudyBlocks((prev) => prev.filter((b) => b.id !== id))}
                  onDeleteCommitment={(id) => setCommitments((prev) => prev.filter((c) => c.id !== id))}
                  onAddCommitment={(c) => setCommitments((prev) => [...prev, c])}
                  onTriggerStudentLedReview={handleTriggerStudentLedReview}
                  onSyncGoogleCalendar={handleSyncGoogleCalendar}
                  isSyncingGoogle={isSyncingGoogle}
                />
              </div>
            ) : (
              <div className="h-full max-w-5xl mx-auto overflow-hidden">
                <TaskBreakdownPanel
                  assignments={assignments}
                  courses={courses}
                  mode={profile.mode}
                  onToggleStepDone={handleToggleStepDone}
                  onRecordTimeCheck={handleRecordTimeCheck}
                  onRequestBreakdown={handleRequestBreakdown}
                  onAddNewAssignment={(as) => setAssignments((prev) => [...prev, as])}
                  onUpdateIfThenPlan={(asId, plan) =>
                    setAssignments((prev) =>
                      prev.map((a) => (a.id === asId ? { ...a, ifThenPlan: plan } : a))
                    )
                  }
                  onUpdateWOOPGoal={(asId, woop) =>
                    setAssignments((prev) =>
                      prev.map((a) => (a.id === asId ? { ...a, woop } : a))
                    )
                  }
                />
              </div>
            )}
          </main>
        </div>
      )}

      {/* Onboarding Questions Modal */}
      <OnboardingModal
        isOpen={isOnboardingOpen}
        initialProfile={profile}
        initialCourses={courses}
        initialCommitments={commitments}
        onComplete={handleOnboardingComplete}
        onClose={() => setIsOnboardingOpen(false)}
        onGoogleSignInSuccess={handleGoogleSignInSuccess}
      />

      {/* Adjust Schedule Modal with Sick Day Locked Commitment awareness */}
      <ScheduleAdjustModal
        isOpen={isAdjustOpen}
        studyBlocks={studyBlocks}
        commitments={commitments}
        assignments={assignments}
        sessionCapMins={profile.sessionCapMins}
        onClose={() => setIsAdjustOpen(false)}
        onApplyAdjustment={(diffData, clearedCommitmentIds) => {
          setIsAdjustOpen(false);
          if (clearedCommitmentIds && clearedCommitmentIds.length > 0) {
            setCommitments((prev) => prev.filter((c) => !clearedCommitmentIds.includes(c.id)));
          }
          setPendingDiff(diffData);
        }}
      />

      {/* End of Week Reflection & Calibration Modal */}
      <WeeklyReflectModal
        isOpen={isReflectOpen}
        profile={profile}
        assignments={assignments}
        studyBlocks={studyBlocks}
        onClose={() => setIsReflectOpen(false)}
        onSaveReflection={(notes, suggestedBuffer) => {
          setProfile((p) => ({ ...p, bufferPct: suggestedBuffer }));
          setMessages((prev) => [
            ...prev,
            {
              id: `msg-reflect-${Date.now()}`,
              sender: "coach",
              text: `✨ Weekly reflection saved! Calibrated your study buffer to ${suggestedBuffer}%. ${notes ? `Reflection note: "${notes}"` : ""}`,
              timestamp: "Just now",
              reasoning: `Updated planning buffer to ${suggestedBuffer}% based on actual time variance.`,
              whyExplanation: "Weekly reflection turns past friction into calibrated planning algorithms for the future."
            }
          ]);
        }}
      />

      {/* Plan Diff Approval Modal with User Adjustments */}
      <PlanDiffModal
        data={pendingDiff}
        onApprove={handleApprovePlanDiff}
        onReject={() => setPendingDiff(null)}
      />

      {/* Privacy Hub Modal */}
      <PrivacyHubModal
        isOpen={isPrivacyOpen}
        onClose={() => setIsPrivacyOpen(false)}
        onWipeData={() => {
          setCourses([]);
          setCommitments([]);
          setAssignments([]);
          setStudyBlocks([]);
          setMessages([
            {
              id: `msg-reset-${Date.now()}`,
              sender: "coach",
              text: "All local data has been purged. Ready for a clean start whenever you are!",
              timestamp: "Just now"
            }
          ]);
        }}
        currentData={{ profile, courses, commitments, assignments, studyBlocks }}
      />

      {/* Syllabus Import Modal */}
      <SyllabusImportModal
        isOpen={isSyllabusOpen}
        onClose={() => setIsSyllabusOpen(false)}
        onConfirmCandidates={handleConfirmCandidates}
      />

      {/* Profile & Schedule Customization Modal */}
      {isProfileModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <div>
                <h3 className="font-semibold text-lg text-slate-900">Edit Profile & Life Commitments</h3>
                <p className="text-xs text-slate-500">
                  Update your student name, coaching mode, enrolled courses, and work shifts.
                </p>
              </div>
              <button
                onClick={() => setIsProfileModalOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-md transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-6 text-xs text-slate-700">
              {/* App Appearance & Color Theme */}
              <div className="space-y-3 p-3.5 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-semibold text-slate-900 dark:text-slate-100 text-sm">Theme & Appearance</h4>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">Personalize AIlearna&apos;s color palette and lighting mode</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsDarkMode((d) => !d)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-600 transition shadow-sm"
                  >
                    {isDarkMode ? "🌙 Dark Mode" : "☀️ Light Mode"}
                  </button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
                  {[
                    { id: "warm", name: "Warm Academic", desc: "Amber & Parchment", color: "bg-amber-100 border-amber-400 text-amber-900" },
                    { id: "midnight", name: "Midnight", desc: "Deep Slate & Indigo", color: "bg-slate-900 border-indigo-500 text-indigo-300" },
                    { id: "forest", name: "Forest Sage", desc: "Emerald & Sage", color: "bg-emerald-100 border-emerald-400 text-emerald-900" },
                    { id: "nordic", name: "Nordic Blue", desc: "Ocean & Ice", color: "bg-sky-100 border-sky-400 text-sky-900" },
                  ].map((theme) => (
                    <button
                      key={theme.id}
                      type="button"
                      onClick={() => setCurrentTheme(theme.id as AppTheme)}
                      className={`p-2.5 rounded-xl border text-left transition flex flex-col justify-between ${
                        currentTheme === theme.id
                          ? "ring-2 ring-indigo-600 border-transparent shadow-sm bg-white dark:bg-slate-800"
                          : "border-slate-200 dark:border-slate-700 hover:border-slate-300 bg-white/60 dark:bg-slate-800/40"
                      }`}
                    >
                      <div className="flex items-center justify-between w-full mb-1">
                        <span className="font-semibold text-[11px] text-slate-800 dark:text-slate-200">{theme.name}</span>
                        <span className={`w-3.5 h-3.5 rounded-full border ${theme.color} inline-block`} />
                      </div>
                      <span className="text-[10px] text-slate-500 dark:text-slate-400">{theme.desc}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Student Profile Settings */}
              <div className="space-y-3">
                <h4 className="font-semibold text-slate-900 text-sm">Student Profile</h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">Your Name</label>
                    <input
                      type="text"
                      value={profile.name}
                      onChange={(e) => setProfile((p) => ({ ...p, name: e.target.value }))}
                      className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">Coaching Mode</label>
                    <select
                      value={profile.mode}
                      onChange={(e) => handleSwitchMode(e.target.value as CoachMode)}
                      className="w-full px-2 py-1.5 border border-slate-200 rounded-lg text-xs bg-white"
                    >
                      <option value="collaborative">Collaborative (Coach drafts)</option>
                      <option value="student_led">Student-Led (You draft, coach audits)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">Session Cap (Mins)</label>
                    <input
                      type="number"
                      min={30}
                      max={120}
                      step={15}
                      value={profile.sessionCapMins}
                      onChange={(e) => setProfile((p) => ({ ...p, sessionCapMins: Number(e.target.value) || 90 }))}
                      className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-xs"
                    />
                  </div>
                </div>
              </div>

              {/* Course Management */}
              <div className="space-y-3 pt-4 border-t border-slate-100">
                <div className="flex items-center justify-between">
                  <h4 className="font-semibold text-slate-900 text-sm">Enrolled Courses ({courses.length})</h4>
                </div>
                <div className="space-y-1.5 max-h-36 overflow-y-auto">
                  {courses.map((c) => (
                    <div
                      key={c.id}
                      className="p-2 rounded-lg border border-slate-200 bg-slate-50 flex items-center justify-between"
                    >
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900">{c.code}</span>
                        <span className="text-slate-600">{c.name}</span>
                      </div>
                      <button
                        onClick={() => setCourses((prev) => prev.filter((x) => x.id !== c.id))}
                        className="text-slate-400 hover:text-rose-600 p-1"
                        title="Remove course"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                  {courses.length === 0 && (
                    <p className="text-slate-400 italic">No courses enrolled yet. Add one below!</p>
                  )}
                </div>

                {/* Add Course Form */}
                <div className="flex gap-2 pt-1">
                  <input
                    type="text"
                    placeholder="Code (e.g. MATH 150)"
                    value={newCourseCode}
                    onChange={(e) => setNewCourseCode(e.target.value)}
                    className="w-1/3 px-2.5 py-1.5 border border-slate-200 rounded-lg text-xs"
                  />
                  <input
                    type="text"
                    placeholder="Course Title (e.g. Linear Algebra)"
                    value={newCourseName}
                    onChange={(e) => setNewCourseName(e.target.value)}
                    className="flex-1 px-2.5 py-1.5 border border-slate-200 rounded-lg text-xs"
                  />
                  <button
                    onClick={() => {
                      if (!newCourseName.trim()) return;
                      const newC: Course = {
                        id: `c-${Date.now()}`,
                        code: newCourseCode.trim() || "COURSE",
                        name: newCourseName.trim(),
                        color: newCourseColor as any,
                        badgeLabel: newCourseCode.trim() || "CRS"
                      };
                      setCourses((prev) => [...prev, newC]);
                      setNewCourseCode("");
                      setNewCourseName("");
                    }}
                    className="px-3 py-1.5 bg-[#D96B43] text-white font-medium rounded-lg hover:bg-[#C85A32] transition flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add
                  </button>
                </div>
              </div>

              {/* Fixed Commitments Management */}
              <div className="space-y-3 pt-4 border-t border-slate-100">
                <div className="flex items-center justify-between">
                  <h4 className="font-semibold text-slate-900 text-sm">
                    Fixed Commitments & Work Shifts ({commitments.length})
                  </h4>
                </div>
                <div className="space-y-1.5 max-h-48 overflow-y-auto">
                  {commitments.map((comm) => (
                    <div
                      key={comm.id}
                      className="p-2 rounded-lg border border-slate-200 bg-slate-50 flex items-center justify-between"
                    >
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-slate-900">{comm.title}</span>
                          <span className="text-[10px] px-1.5 py-0.2 rounded bg-slate-200 text-slate-700 uppercase">
                            {comm.category}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500">
                          {comm.dayOfWeek} {comm.startTime}–{comm.endTime} • {comm.travelPaddingMinutes}m buffer
                        </p>
                      </div>
                      <button
                        onClick={() => setCommitments((prev) => prev.filter((x) => x.id !== comm.id))}
                        className="text-slate-400 hover:text-rose-600 p-1"
                        title="Remove commitment"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                  {commitments.length === 0 && (
                    <p className="text-slate-400 italic">No fixed commitments. Add your shifts or classes below!</p>
                  )}
                </div>

                {/* Add Commitment Mini-Form */}
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80 space-y-2">
                  <span className="font-medium text-slate-800 text-[11px]">Add New Fixed Commitment</span>
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                    <input
                      type="text"
                      placeholder="Title (e.g. Tutoring Shift)"
                      value={newCommTitle}
                      onChange={(e) => setNewCommTitle(e.target.value)}
                      className="sm:col-span-2 px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs"
                    />
                    <select
                      value={newCommDay}
                      onChange={(e) => setNewCommDay(e.target.value as any)}
                      className="px-2 py-1.5 bg-white border border-slate-200 rounded-lg text-xs"
                    >
                      {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => (
                        <option key={d} value={d}>{d}</option>
                      ))}
                    </select>
                    <select
                      value={newCommCat}
                      onChange={(e) => setNewCommCat(e.target.value as any)}
                      className="px-2 py-1.5 bg-white border border-slate-200 rounded-lg text-xs"
                    >
                      <option value="job">Job / Work</option>
                      <option value="class">Class / Lecture</option>
                      <option value="obligation">Personal / Obligation</option>
                    </select>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] text-slate-500">Time:</span>
                      <input
                        type="time"
                        value={newCommStart}
                        onChange={(e) => setNewCommStart(e.target.value)}
                        className="px-2 py-1 bg-white border border-slate-200 rounded-md text-xs"
                      />
                      <span>–</span>
                      <input
                        type="time"
                        value={newCommEnd}
                        onChange={(e) => setNewCommEnd(e.target.value)}
                        className="px-2 py-1 bg-white border border-slate-200 rounded-md text-xs"
                      />
                    </div>
                    <button
                      onClick={() => {
                        if (!newCommTitle.trim()) return;
                        const newComm: FixedCommitment = {
                          id: `comm-${Date.now()}`,
                          title: newCommTitle.trim(),
                          dayOfWeek: newCommDay,
                          startTime: newCommStart,
                          endTime: newCommEnd,
                          travelPaddingMinutes: newCommTravel || 15,
                          locked: true,
                          category: newCommCat
                        };
                        setCommitments((prev) => [...prev, newComm]);
                        setNewCommTitle("");
                      }}
                      className="px-4 py-1.5 bg-[#D96B43] text-white font-medium rounded-lg hover:bg-[#C85A32] transition text-xs"
                    >
                      Save Commitment
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div className="px-6 py-3 bg-slate-50 border-t border-slate-100 flex justify-end">
              <button
                onClick={() => setIsProfileModalOpen(false)}
                className="px-5 py-2 bg-[#D96B43] hover:bg-[#C85A32] text-white font-semibold rounded-xl text-xs transition"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Google Sign-In & Calendar Sync Modal */}
      <GoogleAuthModal
        isOpen={isGoogleAuthModalOpen}
        currentUser={googleUser}
        onClose={() => setIsGoogleAuthModalOpen(false)}
        onSignInSuccess={handleGoogleSignInSuccess}
        onSignOut={handleGoogleSignOut}
        onSyncCalendar={handleSyncGoogleCalendar}
        isSyncingCalendar={isSyncingGoogle}
        syncedEventCount={syncedGCalCount}
      />

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 bg-slate-900 text-white px-4 py-2.5 rounded-2xl shadow-xl flex items-center gap-2 text-xs border border-slate-700 animate-in fade-in slide-in-from-bottom-2 duration-200">
          <Sparkles className="w-4 h-4 text-[#D96B43]" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}

"use client";

import React, { useState, useEffect } from "react";
import {
  Shield,
  RotateCcw,
  Sparkles,
  UserCheck,
  CheckCircle2,
  Calendar,
  Layers,
  HelpCircle,
  AlertTriangle,
  HeartHandshake,
  Settings,
  Plus,
  Trash2,
  X,
  BookOpen,
  Briefcase,
  Flame,
  Compass,
  Play,
  Zap,
  Coffee,
  GraduationCap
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
  SyllabusCandidateItem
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

export default function Home() {
  // 1. Core State (Initialized for realistic student use without persona template locks)
  const [profile, setProfile] = useState<StudentProfile>({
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
    activeJourneyStage: 3
  });

  const [courses, setCourses] = useState<Course[]>([
    { id: "c1", name: "CS 201: Data Structures", code: "CS 201", color: "indigo", badgeLabel: "CS201" },
    { id: "c2", name: "BIO 110: Cellular Biology", code: "BIO 110", color: "emerald", badgeLabel: "BIO110" },
    { id: "c3", name: "WRIT 102: Academic Research", code: "WRIT 102", color: "amber", badgeLabel: "WRIT" }
  ]);

  const [commitments, setCommitments] = useState<FixedCommitment[]>([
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
  ]);

  const [assignments, setAssignments] = useState<Assignment[]>([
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
  ]);

  const [studyBlocks, setStudyBlocks] = useState<StudyBlock[]>([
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
      title: "Protected Rest / Family Downtime",
      dayOfWeek: "Sun",
      startTime: "09:00",
      endTime: "21:00",
      durationMins: 720,
      isProtectedRest: true
    }
  ]);

  // 2. Navigation & Interactive Modals State
  const [activePage, setActivePage] = useState<"dashboard" | "focus">("dashboard");
  const [pendingDiff, setPendingDiff] = useState<PlanDiffPreviewData | null>(null);
  const [isPrivacyOpen, setIsPrivacyOpen] = useState(false);
  const [isSyllabusOpen, setIsSyllabusOpen] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);

  // Modal States
  const [isOnboardingOpen, setIsOnboardingOpen] = useState(false);
  const [isAdjustOpen, setIsAdjustOpen] = useState(false);
  const [isReflectOpen, setIsReflectOpen] = useState(false);

  // Automatically trigger onboarding wizard for first-time visitors
  useEffect(() => {
    if (typeof window !== "undefined") {
      const onboarded = localStorage.getItem("allearna_onboarding_completed");
      if (!onboarded) {
        setIsOnboardingOpen(true);
      }
    }
  }, []);

  // Coach Chat Loading State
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

  // 3. Conversation Messages Stream
  const [messages, setMessages] = useState<CoachMessage[]>([
    {
      id: "msg-1",
      sender: "coach",
      text: "Hello Alex! I'm Allearna, your AI time-management coach. Your work shifts and lectures are locked as non-negotiable anchors. We have your Biology Lab Report due Friday and CS Midterm on Thursday. How would you like to organize your week?",
      timestamp: "Just now",
      reasoning: "Loaded Alex's schedule with 4 fixed commitments and 2 active course milestones. Capped focus blocks at 90m and preserved Sunday rest.",
      whyExplanation: "Treating work shifts and classes as immutable prevents creating fragile, over-ambitious study plans.",
      actions: [
        { id: "act-1", label: "Draft my weekly plan", variant: "primary" },
        { id: "act-2", label: "Start a focus session", variant: "secondary" },
        { id: "act-3", label: "Break down lab report", variant: "subtle" }
      ]
    }
  ]);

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
            ? "I'll draft suggestions and estimates for your review and approval."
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
      summary: `I've mapped out ${diffs.length} study sessions for your upcoming assignments. All classes, work shifts, and Sunday rest remain protected.`,
      diffs,
      proposedBlocks: scheduledBlocks,
      overloadWarning
    });
  };

  // Plan Diff Approval Gate: Human-in-the-Loop Confirmation
  const handleApprovePlanDiff = () => {
    if (!pendingDiff) return;
    setStudyBlocks(pendingDiff.proposedBlocks);
    setMessages((prev) => [
      ...prev,
      {
        id: `msg-${Date.now()}`,
        sender: "coach",
        text: `Plan approved and applied to your calendar! Remember, these times are flexible estimates—you can adjust them anytime as your week unfolds.`,
        timestamp: "Just now",
        reasoning: "Student approved plan diff preview. Applied proposed blocks to weekly calendar.",
        whyExplanation: "Human-in-the-loop approval guarantees that the AI never silently modifies your calendar."
      }
    ]);
    setPendingDiff(null);
  };

  // Step 5: Fast Forward / Schedule Shift Simulation (Direct shortcut)
  const handleFastForwardWeek = () => {
    setIsAdjustOpen(true);
  };

  // Student-Led Mode Coach Review Trigger
  const handleTriggerStudentLedReview = async () => {
    try {
      const res = await fetch("/api/coach/review-plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          blocks: studyBlocks,
          commitments,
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
          reasoning: "Audited calendar for marathon blocks (>90m), travel padding collisions, and workload pacing.",
          whyExplanation: "In Student-led mode, the coach checks for session caps (>90m) and missing travel padding without overriding your authoring choices."
        }
      ]);
    } catch (e) {
      console.error(e);
    }
  };

  // Step 2: Request AI Task Breakdown Trigger
  const handleRequestBreakdown = async (assignmentId: string, showMe: boolean) => {
    setProfile((prev) => ({ ...prev, activeJourneyStage: 2 }));
    const target = assignments.find((a) => a.id === assignmentId);
    if (!target) return;

    try {
      const res = await fetch("/api/coach/breakdown", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          assignmentTitle: target.title,
          courseName: courses.find((c) => c.id === target.courseId)?.name,
          totalHours: Math.round(target.estimatedTotalMins / 60),
          mode: profile.mode,
          showMeRequested: showMe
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
          text: `🎯 Breakdown for "${target.title}":\n${data.coachingAdvice}`,
          timestamp: "Just now",
          reasoning: `Deconstructed "${target.title}" into discipline-specific micro-steps with individual duration estimates.`,
          whyExplanation: data.whyExplanation
        }
      ]);
    } catch (e) {
      console.error(e);
    }
  };

  // Step 4: Toggle Step Done & Time Check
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
        text: `Logged actual time check: took "${check}" than planned. We'll use this variance in Step 6 (Reflect) to calibrate upcoming study blocks!`,
        timestamp: "Just now",
        reasoning: `Recorded actual vs planned variance ("${check}"). Feeding calibration engine.`,
        whyExplanation: "Tracking variance between estimated and actual time builds accurate self-calibration."
      }
    ]);
  };

  // Interactive Natural Discussion with Fast AI Coach + Visible Reasoning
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

      // Agentic Execution: Live modification of calendar study blocks and task breakdowns
      let actionApplied = false;
      if (data.agenticAction) {
        if (data.agenticAction.type === "add_study_block" && data.agenticAction.studyBlock) {
          const sb = data.agenticAction.studyBlock;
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
          actionApplied = true;
        } else if (data.agenticAction.type === "add_assignment" && data.agenticAction.assignment) {
          const as = data.agenticAction.assignment;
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
                { id: `st-agentic-${Date.now()}-1`, assignmentId: newAsId, title: "Review assignment guidelines & prompt", estimatedMins: 30, status: "todo" as const, order: 1 },
                { id: `st-agentic-${Date.now()}-2`, assignmentId: newAsId, title: "Draft core outline & arguments", estimatedMins: 60, status: "todo" as const, order: 2 },
                { id: `st-agentic-${Date.now()}-3`, assignmentId: newAsId, title: "Proofread and submission verification", estimatedMins: 30, status: "todo" as const, order: 3 }
              ];
          const newAssignment: Assignment = {
            id: newAsId,
            courseId: as.courseId || courses[0]?.id || "c1",
            title: as.title || "New Assignment",
            dueDate: as.dueDate || "2026-10-23",
            dueDay: as.dueDay || "Fri",
            dueTime: as.dueTime || "23:59",
            estimatedTotalMins: as.estimatedTotalMins || newSteps.reduce((acc: number, s: any) => acc + s.estimatedMins, 0),
            status: "scheduled",
            steps: newSteps
          };
          setAssignments((prev) => [...prev, newAssignment]);
          actionApplied = true;
        }
      }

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
          isActionApplied: actionApplied,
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
        reasoning: `Onboarding completed for ${data.profile.name}. Mode: ${data.profile.mode}. Focus window: ${data.profile.preferredStudyTime}.`,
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
      <header className="h-14 bg-white/90 backdrop-blur-md border-b border-[#EFE8DF] px-5 flex items-center justify-between shrink-0 shadow-2xs z-10">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-2xl bg-gradient-to-br from-[#D96B43] to-[#C85A32] flex items-center justify-center text-white font-bold text-sm shadow-sm shadow-[#D96B43]/20">
            <GraduationCap className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-sm font-bold tracking-tight text-[#242B35] flex items-center gap-2">
              Allearna <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#FDF3E3] text-[#B87A14] border border-[#F2DEBF]">Collegiate Coach</span>
            </h1>
            <p className="text-[10px] text-[#6B7280]">Adaptive Student Time-Management & Executive Functioning Coach</p>
          </div>
        </div>

        {/* Student Context Status Pill */}
        <div className="hidden md:flex items-center gap-2 px-3 py-1 bg-[#F5F0E8] border border-[#EFE8DF] rounded-2xl text-xs text-[#242B35]">
          <Coffee className="w-3.5 h-3.5 text-[#D96B43]" />
          <span>Student: <strong>{profile.name}</strong></span>
          <span className="text-[#EFE8DF]">•</span>
          <span className="capitalize">{profile.mode === "collaborative" ? "Collaborative" : "Student-Led"}</span>
          <span className="text-[#EFE8DF]">•</span>
          <span><strong>{profile.sessionCapMins}m</strong> Cap</span>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2">
          {/* Start Focus Session Button (Dedicated Page) */}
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
            title="Adjust schedule when work shifts or unexpected events happen"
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

          {/* Edit Profile & Courses Button */}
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
        <main className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-4 p-4 overflow-hidden">
          {/* Left Area (7 cols): Calendar + Task Breakdown */}
          <section className="lg:col-span-7 flex flex-col gap-4 h-full overflow-hidden">
            <div className="flex-1 min-h-[320px]">
              <WeeklyCalendar
                commitments={commitments}
                studyBlocks={studyBlocks}
                courses={courses}
                mode={profile.mode}
                onAddBlockManually={(b) => setStudyBlocks((prev) => [...prev, b])}
                onDeleteBlock={(id) => setStudyBlocks((prev) => prev.filter((b) => b.id !== id))}
                onDeleteCommitment={(id) => setCommitments((prev) => prev.filter((c) => c.id !== id))}
                onTriggerStudentLedReview={handleTriggerStudentLedReview}
              />
            </div>
            <div className="h-64 shrink-0">
              <TaskBreakdownPanel
                assignments={assignments}
                courses={courses}
                mode={profile.mode}
                onToggleStepDone={handleToggleStepDone}
                onRecordTimeCheck={handleRecordTimeCheck}
                onRequestBreakdown={handleRequestBreakdown}
              />
            </div>
          </section>

          {/* Right Area (5 cols): AI Coach Chat & Actions */}
          <section className="lg:col-span-5 h-full overflow-hidden">
            <CoachChat
              messages={messages}
              profile={profile}
              mode={profile.mode}
              isLoading={isCoachLoading}
              onSendMessage={handleSendMessage}
              onTriggerWeeklyPlan={handleTriggerWeeklyPlan}
              onFastForwardWeek={handleFastForwardWeek}
              onOpenSyllabusModal={() => setIsSyllabusOpen(true)}
              onSwitchMode={handleSwitchMode}
            />
          </section>
        </main>
      )}

      {/* Onboarding Questions Modal */}
      <OnboardingModal
        isOpen={isOnboardingOpen}
        initialProfile={profile}
        initialCourses={courses}
        initialCommitments={commitments}
        onComplete={handleOnboardingComplete}
        onClose={() => setIsOnboardingOpen(false)}
      />

      {/* Adjust Schedule Modal (Mid-Week Replan) */}
      <ScheduleAdjustModal
        isOpen={isAdjustOpen}
        studyBlocks={studyBlocks}
        commitments={commitments}
        assignments={assignments}
        sessionCapMins={profile.sessionCapMins}
        onClose={() => setIsAdjustOpen(false)}
        onApplyAdjustment={(diffData) => {
          setIsAdjustOpen(false);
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

      {/* Plan Diff Approval Modal (Human-in-the-Loop) */}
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
                    className="px-3 py-1.5 bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700 transition flex items-center gap-1"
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
                      className="px-4 py-1.5 bg-slate-900 text-white font-medium rounded-lg hover:bg-slate-800 transition text-xs"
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
                className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl text-xs transition"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

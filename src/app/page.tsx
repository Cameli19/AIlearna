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
  Briefcase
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
import { DANIEL_PRESET, SHAUNA_PRESET } from "@/lib/demoPresets";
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

export default function Home() {
  // 1. Core State
  const [activePreset, setActivePreset] = useState<"daniel" | "shauna" | "fresh">("daniel");
  const [profile, setProfile] = useState<StudentProfile>(DANIEL_PRESET.profile);
  const [courses, setCourses] = useState<Course[]>(DANIEL_PRESET.courses);
  const [commitments, setCommitments] = useState<FixedCommitment[]>(DANIEL_PRESET.commitments);
  const [assignments, setAssignments] = useState<Assignment[]>(DANIEL_PRESET.assignments);
  const [studyBlocks, setStudyBlocks] = useState<StudyBlock[]>(DANIEL_PRESET.studyBlocks);

  // 2. Modals & Diff Preview Gate: Student Human-in-the-Loop Confirmation
  const [pendingDiff, setPendingDiff] = useState<PlanDiffPreviewData | null>(null);
  const [isPrivacyOpen, setIsPrivacyOpen] = useState(false);
  const [isSyllabusOpen, setIsSyllabusOpen] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);

  // Profile customization drafts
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
      text: "Hi Daniel! I've loaded your schedule around your barista job. We have two course deadlines coming up next week: your Biology Lab Report (Friday) and your CS 201 Midterm (Thursday).",
      timestamp: "10:00 AM",
      whyExplanation: "Scheduling around immutable barista shifts ensures study sessions are realistic and won't get cancelled.",
      actions: [
        { id: "act-1", label: "Draft my week", variant: "primary" },
        { id: "act-2", label: "Break down lab report", variant: "secondary" }
      ]
    }
  ]);

  // Load Preset Handler
  const loadPreset = (preset: "daniel" | "shauna" | "fresh") => {
    setActivePreset(preset);
    if (preset === "daniel") {
      setProfile(DANIEL_PRESET.profile);
      setCourses(DANIEL_PRESET.courses);
      setCommitments(DANIEL_PRESET.commitments);
      setAssignments(DANIEL_PRESET.assignments);
      setStudyBlocks(DANIEL_PRESET.studyBlocks);
      setMessages([
        {
          id: `msg-${Date.now()}`,
          sender: "coach",
          text: "Loaded Daniel's Collaborative profile (procrastinator persona, 15h barista job). What would you like to plan today?",
          timestamp: "Just now",
          whyExplanation: "Collaborative mode keeps the student in the driver's seat by drafting suggestions and asking for approval."
        }
      ]);
    } else if (preset === "shauna") {
      setProfile(SHAUNA_PRESET.profile);
      setCourses(SHAUNA_PRESET.courses);
      setCommitments(SHAUNA_PRESET.commitments);
      setAssignments(SHAUNA_PRESET.assignments);
      setStudyBlocks(SHAUNA_PRESET.studyBlocks);
      setMessages([
        {
          id: `msg-${Date.now()}`,
          sender: "coach",
          text: "Loaded Shauna's Student-led profile (over-committer persona, city coordinator role). In this mode, you author your schedule, and I review it for pacing and burnout risks.",
          timestamp: "Just now",
          whyExplanation: "Student-led mode fosters autonomous executive functioning without spoon-feeding."
        }
      ]);
    } else {
      // Start Fresh (Welcome screen with empty schedule)
      setProfile({
        name: "Student",
        mode: "collaborative",
        sessionCapMins: 90,
        travelPaddingMins: 15,
        bufferPct: 15,
        preferredStudyTime: "evening",
        nudgeCountToday: 0,
        nudgeCapDaily: 1,
        consecutiveDeclines: 0,
        hasCompletedOnboarding: false,
        activeJourneyStage: 1
      });
      setCourses([]);
      setCommitments([]);
      setAssignments([]);
      setStudyBlocks([]);
      setMessages([
        {
          id: `msg-${Date.now()}`,
          sender: "coach",
          text: "Welcome! Rather than starting with a blank calendar, paste your syllabus (click 'Import Syllabus') or tell me your fixed shifts, and we'll scaffold your week together.",
          timestamp: "Just now",
          whyExplanation: "Low-friction conversational onboarding with fully editable defaults."
        }
      ]);
    }
  };

  // Switch Mode Handler: switch modes without losing work
  const handleSwitchMode = (newMode: CoachMode) => {
    setProfile((prev) => ({ ...prev, mode: newMode }));
    setMessages((prev) => [
      ...prev,
      {
        id: `msg-${Date.now()}`,
        sender: "coach",
        text: `Switched to ${newMode === "collaborative" ? "Collaborative" : "Student-led"} mode! All your courses, assignments, and study blocks are preserved.`,
        timestamp: "Just now",
        whyExplanation: "Graduating from Collaborative to Student-led mode supports student executive functioning and planning autonomy."
      }
    ]);
  };

  // Deterministic Weekly Planning Trigger
  const handleTriggerWeeklyPlan = () => {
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
    const { scheduledBlocks, unplacedSteps, overloadWarning } = generateDeterministicSchedule(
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
        reason: "Scheduled around fixed commitments and session cap (90m)"
      }));

    setPendingDiff({
      id: `plan-${Date.now()}`,
      title: "Proposed Weekly Study Schedule",
      summary: `I've mapped out ${diffs.length} study sessions for your upcoming assignments. All classes, barista shifts, and Sunday rest remain protected.`,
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
        text: `Plan approved and applied to your calendar! Remember, these times are flexible estimates—you can adjust them anytime.`,
        timestamp: "Just now"
      }
    ]);
    setPendingDiff(null);
  };

  // Schedule Shift Simulation: Manager adds an unexpected work shift
  const handleFastForwardWeek = () => {
    // Student schedule adjustment: Manager adds Thursday shift 16:00-20:00
    const newShift: FixedCommitment = {
      id: `fc-extra-${Date.now()}`,
      title: "Barista Shift (Extra Manager Request)",
      dayOfWeek: "Thu",
      startTime: "16:00",
      endTime: "20:00",
      travelPaddingMinutes: 20,
      locked: true,
      category: "job"
    };

    const updatedCommitments = [...commitments, newShift];
    setCommitments(updatedCommitments);

    // Identify conflicting study blocks on Thursday
    const conflicting = studyBlocks.filter(
      (b) => b.dayOfWeek === "Thu" && !b.isProtectedRest
    );

    // Re-plan around extra shift
    const nonConflicting = studyBlocks.filter((b) => !conflicting.includes(b));
    const reallocated: StudyBlock[] = conflicting.map((b) => ({
      ...b,
      dayOfWeek: "Sat",
      startTime: "10:30",
      endTime: "12:00",
      durationMins: 90
    }));

    const proposed = [...nonConflicting, ...reallocated];

    setPendingDiff({
      id: `replan-${Date.now()}`,
      title: "Schedule Adjustment: Extra Work Shift Added",
      summary: "Your manager added a Thursday 4–8 PM shift, which conflicts with your lab report drafting block. I've prepared a proposed adjustment moving it to Saturday morning so your weekend rest remains intact.",
      diffs: conflicting.map((b) => ({
        id: `move-${b.id}`,
        type: "move" as const,
        block: { ...b, dayOfWeek: "Sat", startTime: "10:30", endTime: "12:00" },
        previousSlot: { dayOfWeek: "Thu", startTime: b.startTime, endTime: b.endTime },
        reason: "Shifted to Saturday morning to protect Thursday job shift"
      })),
      proposedBlocks: proposed
    });

    setMessages((prev) => [
      ...prev,
      {
        id: `msg-${Date.now()}`,
        sender: "coach",
        text: "⚡ Schedule Shift Simulated: A Thursday 4–8 PM work shift was added. Fixed job commitments are locked and protected. I've prepared a Change Preview showing how to shift study time without cramming.",
        timestamp: "Just now",
        whyExplanation: "Deterministic approval checks ensure the AI can never alter your calendar without your explicit confirmation."
      }
    ]);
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
          whyExplanation: "In Student-led mode, the coach checks for session caps (>90m), missing travel padding, and deadline conflicts without overriding your authoring choices."
        }
      ]);
    } catch (e) {
      console.error(e);
    }
  };

  // Request AI Task Breakdown Trigger
  const handleRequestBreakdown = async (assignmentId: string, showMe: boolean) => {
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
        text: `Logged actual time check: took "${check}" than planned. We'll use this variance to calibrate your upcoming study estimates!`,
        timestamp: "Just now"
      }
    ]);
  };

  // Helper to generate tailored initial steps for newly added/imported assignments
  const generateTailoredInitialSteps = (assignmentId: string, title: string, courseName: string) => {
    const lower = `${title} ${courseName}`.toLowerCase();
    if (lower.includes("lab") || lower.includes("bio") || lower.includes("chem") || lower.includes("phys")) {
      return [
        { id: `step-${Date.now()}-1`, assignmentId, title: "Audit raw lab data & calculate summary stats", estimatedMins: 60, status: "todo" as const, order: 1 },
        { id: `step-${Date.now()}-2`, assignmentId, title: "Draft Methods & Materials procedure sections", estimatedMins: 75, status: "todo" as const, order: 2 },
        { id: `step-${Date.now()}-3`, assignmentId, title: "Produce charts and write Results & Discussion", estimatedMins: 90, status: "todo" as const, order: 3 },
        { id: `step-${Date.now()}-4`, assignmentId, title: "Final proofreading & lab rubric self-check", estimatedMins: 45, status: "todo" as const, order: 4 },
      ];
    }
    if (lower.includes("code") || lower.includes("cs ") || lower.includes("program") || lower.includes("data structure") || lower.includes("algorithm")) {
      return [
        { id: `step-${Date.now()}-1`, assignmentId, title: "Deconstruct assignment spec & scaffold data structures", estimatedMins: 60, status: "todo" as const, order: 1 },
        { id: `step-${Date.now()}-2`, assignmentId, title: "Implement core algorithm methods & test cases", estimatedMins: 90, status: "todo" as const, order: 2 },
        { id: `step-${Date.now()}-3`, assignmentId, title: "Run test suite, verify edge conditions & debug", estimatedMins: 75, status: "todo" as const, order: 3 },
        { id: `step-${Date.now()}-4`, assignmentId, title: "Code cleanup, inline comments & autograder submission", estimatedMins: 45, status: "todo" as const, order: 4 },
      ];
    }
    if (lower.includes("exam") || lower.includes("midterm") || lower.includes("final") || lower.includes("quiz")) {
      return [
        { id: `step-${Date.now()}-1`, assignmentId, title: "Review lecture slides & create high-yield formula sheet", estimatedMins: 75, status: "todo" as const, order: 1 },
        { id: `step-${Date.now()}-2`, assignmentId, title: "Solve timed practice exam problems under real conditions", estimatedMins: 90, status: "todo" as const, order: 2 },
        { id: `step-${Date.now()}-3`, assignmentId, title: "Review missed problems & active recall drills", estimatedMins: 60, status: "todo" as const, order: 3 },
      ];
    }
    if (lower.includes("paper") || lower.includes("essay") || lower.includes("proposal") || lower.includes("report") || lower.includes("thesis")) {
      return [
        { id: `step-${Date.now()}-1`, assignmentId, title: "Compile scholarly sources & draft structured outline", estimatedMins: 75, status: "todo" as const, order: 1 },
        { id: `step-${Date.now()}-2`, assignmentId, title: "Draft literature review & background context", estimatedMins: 90, status: "todo" as const, order: 2 },
        { id: `step-${Date.now()}-3`, assignmentId, title: "Develop core analysis arguments & evidence synthesis", estimatedMins: 90, status: "todo" as const, order: 3 },
        { id: `step-${Date.now()}-4`, assignmentId, title: "Format citations (APA/MLA) and proofread final draft", estimatedMins: 60, status: "todo" as const, order: 4 },
      ];
    }
    return [
      { id: `step-${Date.now()}-1`, assignmentId, title: `Deconstruct rubric and compile sources for ${title}`, estimatedMins: 60, status: "todo" as const, order: 1 },
      { id: `step-${Date.now()}-2`, assignmentId, title: `Draft core framework and initial milestones`, estimatedMins: 90, status: "todo" as const, order: 2 },
      { id: `step-${Date.now()}-3`, assignmentId, title: `Refine technical details and verify accuracy`, estimatedMins: 75, status: "todo" as const, order: 3 },
      { id: `step-${Date.now()}-4`, assignmentId, title: `Final polish, reference check & submission checklist`, estimatedMins: 45, status: "todo" as const, order: 4 },
    ];
  };

  // Confirm Syllabus Candidates
  const handleConfirmCandidates = (items: SyllabusCandidateItem[]) => {
    const newAssignments: Assignment[] = items.map((it, idx) => {
      const assignmentId = `as-imported-${Date.now()}-${idx}`;
      return {
        id: assignmentId,
        courseId: courses[0]?.id || "c1",
        title: it.title,
        dueDate: it.dueDate,
        dueDay: "Fri",
        dueTime: it.dueTime,
        estimatedTotalMins: Math.round(it.estimatedHours * 60),
        status: "scheduled",
        sourceLine: it.sourceLine,
        steps: generateTailoredInitialSteps(assignmentId, it.title, it.courseName)
      };
    });

    setAssignments((prev) => [...prev, ...newAssignments]);
    setMessages((prev) => [
      ...prev,
      {
        id: `msg-${Date.now()}`,
        sender: "coach",
        text: `Added ${newAssignments.length} confirmed assignment(s) with tailored sub-90m study steps. Tap 'Draft Weekly Plan' whenever you're ready to fit them into your calendar!`,
        timestamp: "Just now"
      }
    ]);
  };

  // Quick Capture / Interactive AI Coach Chat
  const handleSendMessage = async (text: string) => {
    const userMsg: CoachMessage = {
      id: `user-${Date.now()}`,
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

    if (lower.includes("fast forward") || lower === "simulate schedule shift") {
      handleFastForwardWeek();
      return;
    }

    // Interactive discussion via /api/coach/chat
    try {
      const res = await fetch("/api/coach/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: text,
          history: messages.slice(-6).map((m) => ({ sender: m.sender, text: m.text })),
          studentContext: {
            name: profile.name,
            mode: profile.mode,
            sessionCapMins: profile.sessionCapMins,
            preferredStudyTime: profile.preferredStudyTime,
            courses: courses.map((c) => ({ name: c.name, code: c.code })),
            commitments: commitments.map((c) => ({
              title: c.title,
              dayOfWeek: c.dayOfWeek,
              startTime: c.startTime,
              endTime: c.endTime,
              category: c.category
            })),
            assignments: assignments.map((a) => ({
              title: a.title,
              dueDate: a.dueDate,
              dueDay: a.dueDay,
              stepsCount: a.steps.length
            }))
          }
        })
      });

      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        {
          id: `reply-${Date.now()}`,
          sender: "coach",
          text: data.reply || "I understand. Let's make sure your study plan accommodates that comfortably.",
          timestamp: "Just now",
          whyExplanation: data.whyExplanation,
          actions: data.suggestedAction ? [
            { id: `act-${Date.now()}`, label: data.suggestedAction, variant: "primary" }
          ] : undefined
        }
      ]);
    } catch (e) {
      console.error("Chat error:", e);
      setMessages((prev) => [
        ...prev,
        {
          id: `reply-err-${Date.now()}`,
          sender: "coach",
          text: "I heard you! In your schedule, protecting your fixed commitments and keeping study blocks capped at 90 minutes is our top priority. Would you like to draft a fresh weekly schedule or break down a specific task?",
          timestamp: "Just now"
        }
      ]);
    }
  };

  return (
    <div className="flex flex-col h-screen max-h-screen bg-slate-100 text-slate-800 overflow-hidden font-sans">
      {/* Top Application Bar */}
      <header className="h-14 bg-white border-b border-slate-200/80 px-5 flex items-center justify-between shrink-0 shadow-2xs z-10">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 flex items-center justify-center text-white font-bold text-sm shadow-sm shadow-indigo-200">
            A
          </div>
          <div>
            <h1 className="text-sm font-bold tracking-tight text-slate-900 flex items-center gap-2">
              Allearna <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700">Student Coach</span>
            </h1>
            <p className="text-[10px] text-slate-500">Adaptive AI Student Time-Management Coach</p>
          </div>
        </div>

        {/* Preset Templates + Customization + Privacy Hub */}
        <div className="flex items-center gap-2">
          {/* Preset Buttons */}
          <div className="flex bg-slate-100 p-1 rounded-xl text-xs font-medium">
            <button
              onClick={() => loadPreset("daniel")}
              className={`px-2.5 py-1 rounded-lg transition text-[11px] ${
                activePreset === "daniel"
                  ? "bg-white text-indigo-700 font-semibold shadow-2xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
              title="Collaborative mode template: Daniel's 15h barista job and balanced coursework"
            >
              Template: Daniel (Collab)
            </button>
            <button
              onClick={() => loadPreset("shauna")}
              className={`px-2.5 py-1 rounded-lg transition text-[11px] ${
                activePreset === "shauna"
                  ? "bg-white text-emerald-700 font-semibold shadow-2xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
              title="Student-led mode template: Shauna's city coordinator role and capstone"
            >
              Template: Shauna (Student-Led)
            </button>
            <button
              onClick={() => loadPreset("fresh")}
              className={`px-2.5 py-1 rounded-lg transition text-[11px] ${
                activePreset === "fresh"
                  ? "bg-white text-slate-900 font-semibold shadow-2xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Blank Canvas
            </button>
          </div>

          {/* Edit Profile & Courses Button */}
          <button
            onClick={() => setIsProfileModalOpen(true)}
            className="flex items-center gap-1.5 text-xs px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-medium transition"
            title="Edit student name, add/remove courses, or adjust work shifts"
          >
            <Settings className="w-3.5 h-3.5 text-slate-600" />
            <span className="hidden sm:inline">Customize Profile</span>
          </button>

          {/* Privacy Hub Button */}
          <button
            onClick={() => setIsPrivacyOpen(true)}
            className="flex items-center gap-1.5 text-xs px-3 py-1.5 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200/80 rounded-xl font-medium transition"
          >
            <Shield className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Privacy Hub</span>
          </button>
        </div>
      </header>

      {/* 6-Stage Journey Tracker */}
      <div className="bg-white border-b border-slate-200/60 px-6 py-2 flex items-center justify-between text-xs overflow-x-auto shrink-0">
        <div className="flex items-center gap-6 min-w-[650px]">
          {[
            { num: 1, label: "Onboard" },
            { num: 2, label: "Break Down" },
            { num: 3, label: "Plan Week" },
            { num: 4, label: "Do Work" },
            { num: 5, label: "Adjust" },
            { num: 6, label: "Reflect" }
          ].map((st) => (
            <div key={st.num} className="flex items-center gap-2">
              <span
                className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${
                  st.num <= profile.activeJourneyStage
                    ? "bg-indigo-600 text-white"
                    : "bg-slate-100 text-slate-400"
                }`}
              >
                {st.num}
              </span>
              <span
                className={`text-[11px] font-medium ${
                  st.num === profile.activeJourneyStage
                    ? "text-indigo-900 font-semibold"
                    : "text-slate-500"
                }`}
              >
                {st.label}
              </span>
            </div>
          ))}
        </div>

        <div className="text-[11px] text-slate-500 hidden md:block">
          Student: <strong className="text-slate-800">{profile.name}</strong> • Mode: <strong className="text-slate-800 capitalize">{profile.mode}</strong> • {profile.sessionCapMins}m session cap
        </div>
      </div>

      {/* Split-Pane Main Body */}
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
            onSendMessage={handleSendMessage}
            onTriggerWeeklyPlan={handleTriggerWeeklyPlan}
            onFastForwardWeek={handleFastForwardWeek}
            onOpenSyllabusModal={() => setIsSyllabusOpen(true)}
            onSwitchMode={handleSwitchMode}
          />
        </section>
      </main>

      {/* Modals */}
      <PlanDiffModal
        data={pendingDiff}
        onApprove={handleApprovePlanDiff}
        onReject={() => setPendingDiff(null)}
      />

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

      <SyllabusImportModal
        isOpen={isSyllabusOpen}
        onClose={() => setIsSyllabusOpen(false)}
        onConfirmCandidates={handleConfirmCandidates}
      />

      {/* Profile & Schedule Customization Modal */}
      {isProfileModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <div>
                <h3 className="font-semibold text-lg text-slate-900">Customize Profile & Life Commitments</h3>
                <p className="text-xs text-slate-500">
                  Adapt starter personas or customize your real student schedule, courses, and job shifts.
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

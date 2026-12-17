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
  HeartHandshake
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

  // 2. Modals & Diff Preview Gate (S6, P5, A3)
  const [pendingDiff, setPendingDiff] = useState<PlanDiffPreviewData | null>(null);
  const [isPrivacyOpen, setIsPrivacyOpen] = useState(false);
  const [isSyllabusOpen, setIsSyllabusOpen] = useState(false);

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
      // Start Fresh (O1 Welcome screen with sample week)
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
          text: "Welcome! Rather than starting with a blank calendar, paste your syllabus (or click 'Ingest Syllabus') or tell me your fixed shifts, and we'll scaffold your week together.",
          timestamp: "Just now",
          whyExplanation: "Low-friction conversational onboarding with editable defaults (O2, O5)."
        }
      ]);
    }
  };

  // Switch Mode Handler (R4: switch modes without losing work)
  const handleSwitchMode = (newMode: CoachMode) => {
    setProfile((prev) => ({ ...prev, mode: newMode }));
    setMessages((prev) => [
      ...prev,
      {
        id: `msg-${Date.now()}`,
        sender: "coach",
        text: `Switched to ${newMode === "collaborative" ? "Collaborative" : "Student-led"} mode! All your courses, assignments, and study blocks are preserved.`,
        timestamp: "Just now",
        whyExplanation: "Graduating from Collaborative to Student-led mode represents student growth in planning autonomy (R4)."
      }
    ]);
  };

  // Deterministic Weekly Planning Trigger (P1, P5)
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

  // Plan Diff Approval Gate (S6, P5, A3)
  const handleApprovePlanDiff = () => {
    if (!pendingDiff) return;
    setStudyBlocks(pendingDiff.proposedBlocks);
    setMessages((prev) => [
      ...prev,
      {
        id: `msg-${Date.now()}`,
        sender: "coach",
        text: `Plan approved and applied to your calendar! Remember, these times are initial trial estimates (P6)—you can adjust them anytime.`,
        timestamp: "Just now"
      }
    ]);
    setPendingDiff(null);
  };

  // Fast-Forward Demo Trigger (X4, A2: Manager adds a Thursday shift)
  const handleFastForwardWeek = () => {
    // Daniel's User Story adjustment moment: Manager adds Thursday shift 16:00-20:00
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

    // Re-plan around extra shift (A2)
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
      title: "Re-Plan: Extra Barista Shift Added (A2)",
      summary: "Your manager added a Thursday 4–8 PM shift, which wiped out your lab report drafting block. I moved it to Saturday morning so your Sunday rest remains intact.",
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
        text: "⚡ Fast-Forwarded: Your manager added a Thursday shift. In accordance with rule S13, your fixed work shift is locked and cannot be moved. I've prepared a Change Preview (A3) showing how to shift study time without cramming.",
        timestamp: "Just now",
        whyExplanation: "Deterministic approval checks run in regular code so the AI can never alter your calendar without your explicit yes."
      }
    ]);
  };

  // Student-Led Mode Coach Review Trigger (R5)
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

      let text = `📋 Coach Review (R5):\n${data.summary}\n`;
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

  // Request Breakdown Trigger (B1, B3)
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

  // Toggle Step Done & Time Check (D2, D4)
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

  // Confirm Syllabus Candidates (O3)
  const handleConfirmCandidates = (items: SyllabusCandidateItem[]) => {
    const newAssignments: Assignment[] = items.map((it, idx) => ({
      id: `as-imported-${Date.now()}-${idx}`,
      courseId: courses[0]?.id || "c1",
      title: it.title,
      dueDate: it.dueDate,
      dueDay: "Fri",
      dueTime: it.dueTime,
      estimatedTotalMins: Math.round(it.estimatedHours * 60),
      status: "scheduled",
      sourceLine: it.sourceLine,
      steps: [
        {
          id: `step-imp-${idx}-1`,
          assignmentId: `as-imported-${Date.now()}-${idx}`,
          title: "Initial research & outline",
          estimatedMins: 60,
          status: "todo",
          order: 1
        },
        {
          id: `step-imp-${idx}-2`,
          assignmentId: `as-imported-${Date.now()}-${idx}`,
          title: "Drafting core sections",
          estimatedMins: 90,
          status: "todo",
          order: 2
        }
      ]
    }));

    setAssignments((prev) => [...prev, ...newAssignments]);
    setMessages((prev) => [
      ...prev,
      {
        id: `msg-${Date.now()}`,
        sender: "coach",
        text: `Added ${newAssignments.length} confirmed assignment(s) from your syllabus. Tap 'Draft Weekly Plan' whenever you are ready to schedule them!`,
        timestamp: "Just now"
      }
    ]);
  };

  // Quick Capture / Chat Send
  const handleSendMessage = (text: string) => {
    const userMsg: CoachMessage = {
      id: `user-${Date.now()}`,
      sender: "student",
      text,
      timestamp: "Just now"
    };
    setMessages((prev) => [...prev, userMsg]);

    const lower = text.toLowerCase();
    if (lower.includes("plan") || lower.includes("draft")) {
      handleTriggerWeeklyPlan();
    } else if (lower.includes("fast forward") || lower.includes("shift")) {
      handleFastForwardWeek();
    } else if (lower.includes("break down")) {
      if (assignments.length > 0) {
        handleRequestBreakdown(assignments[0].id, false);
      }
    } else {
      setTimeout(() => {
        setMessages((prev) => [
          ...prev,
          {
            id: `reply-${Date.now()}`,
            sender: "coach",
            text: `Got it. In ${profile.mode} mode, I will help you balance that with your coursework. Would you like me to update your schedule preview?`,
            timestamp: "Just now",
            whyExplanation: "We keep communication transparent and actionable."
          }
        ]);
      }, 500);
    }
  };

  return (
    <div className="flex flex-col h-screen max-h-screen bg-slate-100 text-slate-800 overflow-hidden font-sans">
      {/* Top Application Bar */}
      <header className="h-14 bg-white border-b border-slate-200/80 px-5 flex items-center justify-between shrink-0 shadow-2xs z-10">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-600 to-indigo-800 flex items-center justify-center text-white font-bold text-sm shadow-sm shadow-indigo-200">
            C
          </div>
          <div>
            <h1 className="text-sm font-bold tracking-tight text-slate-900 flex items-center gap-2">
              Camellia <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700">Student Coach</span>
            </h1>
            <p className="text-[10px] text-slate-400">DSV Buildathon 2026 • Privacy-by-Design Prototype</p>
          </div>
        </div>

        {/* Preset Switcher + Privacy Hub */}
        <div className="flex items-center gap-2.5">
          {/* Preset Buttons */}
          <div className="flex bg-slate-100 p-1 rounded-xl text-xs font-medium">
            <button
              onClick={() => loadPreset("daniel")}
              className={`px-3 py-1 rounded-lg transition ${
                activePreset === "daniel"
                  ? "bg-white text-indigo-700 font-semibold shadow-2xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Daniel (Collab)
            </button>
            <button
              onClick={() => loadPreset("shauna")}
              className={`px-3 py-1 rounded-lg transition ${
                activePreset === "shauna"
                  ? "bg-white text-emerald-700 font-semibold shadow-2xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Shauna (Student-Led)
            </button>
            <button
              onClick={() => loadPreset("fresh")}
              className={`px-3 py-1 rounded-lg transition ${
                activePreset === "fresh"
                  ? "bg-white text-slate-900 font-semibold shadow-2xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Start Fresh
            </button>
          </div>

          {/* Privacy Hub Button (S3) */}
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

        <div className="text-[11px] text-slate-400 hidden md:block">
          Mode: <strong className="text-slate-700 capitalize">{profile.mode}</strong> • 90m session cap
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
    </div>
  );
}

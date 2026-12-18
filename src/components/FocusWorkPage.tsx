"use client";

import React, { useState, useEffect } from "react";
import {
  Play,
  Pause,
  RotateCcw,
  CheckCircle2,
  Clock,
  Flame,
  AlertCircle,
  Sparkles,
  ArrowLeft,
  BookOpen,
  Coffee,
  Check,
  Target,
  Smile,
  Zap,
  Laptop,
  MessageSquare,
  HelpCircle,
  UploadCloud,
  FileText,
  Lightbulb,
  Sliders,
  Send,
  Loader2
} from "lucide-react";
import { Assignment, AssignmentStep, StudyBlock } from "@/types/domain";

type PomodoroPhase = "study" | "short_break" | "long_break";

interface FocusWorkPageProps {
  assignments: Assignment[];
  studyBlocks: StudyBlock[];
  onBackToDashboard: () => void;
  onToggleStepDone: (stepId: string) => void;
  onRecordTimeCheck: (stepId: string, check: "less" | "about" | "more") => void;
  onSessionComplete?: (minsSpent: number, friction: string) => void;
}

export const FocusWorkPage: React.FC<FocusWorkPageProps> = ({
  assignments,
  studyBlocks,
  onBackToDashboard,
  onToggleStepDone,
  onRecordTimeCheck,
  onSessionComplete
}) => {
  // Select target assignment
  const [selectedAssignmentId, setSelectedAssignmentId] = useState<string>(
    assignments[0]?.id || ""
  );

  // SimplePomo-inspired 3-Phase Loop Configuration
  const [studyMinutes, setStudyMinutes] = useState<number>(25);
  const [shortBreakMinutes, setShortBreakMinutes] = useState<number>(5);
  const [longBreakMinutes, setLongBreakMinutes] = useState<number>(15);
  const [roundsBeforeLongBreak, setRoundsBeforeLongBreak] = useState<number>(4);

  // Live Timer State
  const [currentPhase, setCurrentPhase] = useState<PomodoroPhase>("study");
  const [completedRounds, setCompletedRounds] = useState<number>(0);
  const [secondsLeft, setSecondsLeft] = useState<number>(25 * 60);
  const [isActive, setIsActive] = useState<boolean>(false);
  const [isLoopEnabled, setIsLoopEnabled] = useState<boolean>(true);
  const [showSettingsDrawer, setShowSettingsDrawer] = useState<boolean>(false);
  const [showCelebration, setShowCelebration] = useState<boolean>(false);

  // Friction state
  const [selectedFriction, setSelectedFriction] = useState<string>("In the flow / focused");
  const [frictionNote, setFrictionNote] = useState<string>("");

  // Socratic Deep Work AI Assistant state
  const [socraticQuery, setSocraticQuery] = useState<string>("");
  const [socraticResponse, setSocraticResponse] = useState<{
    hint: string;
    conceptBreakdown: string[];
    studyTrick: string;
  } | null>(null);
  const [isAskingSocratic, setIsAskingSocratic] = useState<boolean>(false);
  const [uploadedImageName, setUploadedImageName] = useState<string>("");

  useEffect(() => {
    if (!selectedAssignmentId && assignments.length > 0) {
      setSelectedAssignmentId(assignments[0].id);
    }
  }, [assignments, selectedAssignmentId]);

  // Phase transition logic
  const handlePhaseComplete = () => {
    if (currentPhase === "study") {
      const newRounds = completedRounds + 1;
      setCompletedRounds(newRounds);

      if (newRounds % roundsBeforeLongBreak === 0) {
        // Time for long break
        setCurrentPhase("long_break");
        setSecondsLeft(longBreakMinutes * 60);
      } else {
        // Short break
        setCurrentPhase("short_break");
        setSecondsLeft(shortBreakMinutes * 60);
      }
    } else {
      // Returning from break to study
      setCurrentPhase("study");
      setSecondsLeft(studyMinutes * 60);
    }

    if (!isLoopEnabled) {
      setIsActive(false);
    }
  };

  // Timer countdown
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (isActive && secondsLeft > 0) {
      interval = setInterval(() => {
        setSecondsLeft((prev) => prev - 1);
      }, 1000);
    } else if (secondsLeft === 0 && isActive) {
      handlePhaseComplete();
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isActive, secondsLeft, currentPhase, completedRounds, isLoopEnabled, studyMinutes, shortBreakMinutes, longBreakMinutes, roundsBeforeLongBreak]);

  const currentAssignment = assignments.find((a) => a.id === selectedAssignmentId);

  const handleStartTimer = () => setIsActive(true);
  const handlePauseTimer = () => setIsActive(false);

  const handleSwitchPhase = (phase: PomodoroPhase) => {
    setIsActive(false);
    setCurrentPhase(phase);
    if (phase === "study") setSecondsLeft(studyMinutes * 60);
    else if (phase === "short_break") setSecondsLeft(shortBreakMinutes * 60);
    else if (phase === "long_break") setSecondsLeft(longBreakMinutes * 60);
  };

  const handleResetCurrentPhase = () => {
    setIsActive(false);
    if (currentPhase === "study") setSecondsLeft(studyMinutes * 60);
    else if (currentPhase === "short_break") setSecondsLeft(shortBreakMinutes * 60);
    else if (currentPhase === "long_break") setSecondsLeft(longBreakMinutes * 60);
  };

  const getPhaseDurationSeconds = () => {
    if (currentPhase === "study") return studyMinutes * 60;
    if (currentPhase === "short_break") return shortBreakMinutes * 60;
    return longBreakMinutes * 60;
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  const currentDurationSecs = getPhaseDurationSeconds();
  const progressPct = Math.min(
    100,
    Math.round(((currentDurationSecs - secondsLeft) / currentDurationSecs) * 100)
  );

  const handleAskSocraticCoach = async () => {
    if (!socraticQuery.trim()) return;
    setIsAskingSocratic(true);
    try {
      const res = await fetch("/api/coach/deep-work-assist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: socraticQuery,
          contextAssignment: currentAssignment?.title || "Focus task"
        })
      });
      const data = await res.json();
      setSocraticResponse(data);
    } catch (err) {
      console.error("Socratic coach failed:", err);
    } finally {
      setIsAskingSocratic(false);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setUploadedImageName(file.name);
      setSocraticQuery((prev) =>
        prev ? `${prev} (Attached screenshot: ${file.name})` : `Can you break down what this assignment question is asking? (${file.name})`
      );
    }
  };

  const handleFinishSession = () => {
    setShowCelebration(true);
  };

  const handleConfirmExit = () => {
    const minsSpent = Math.max(1, Math.round((currentDurationSecs - secondsLeft) / 60) + completedRounds * studyMinutes);
    if (onSessionComplete) {
      onSessionComplete(minsSpent, selectedFriction);
    }
    onBackToDashboard();
  };

  return (
    <div className="flex flex-col min-h-screen overflow-y-auto bg-[#FAF7F2] text-[#242B35] font-sans pb-24">
      {/* Top Navigation Bar */}
      <header className="h-16 bg-white border-b border-[#EFE8DF] px-6 flex items-center justify-between shrink-0 shadow-2xs sticky top-0 z-20">
        <div className="flex items-center gap-4">
          <button
            onClick={onBackToDashboard}
            className="flex items-center gap-2 px-3.5 py-1.5 bg-[#FAF7F2] hover:bg-[#EFE8DF] text-[#242B35] font-semibold text-xs rounded-xl border border-[#EFE8DF] transition shadow-2xs"
          >
            <ArrowLeft className="w-4 h-4 text-[#D96B43]" />
            <span>Back to Dashboard</span>
          </button>
          <div className="h-5 w-px bg-[#EFE8DF]" />
          <div>
            <h1 className="text-sm font-bold text-[#242B35] flex items-center gap-2">
              Focus Work Session
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#FBECE6] text-[#C85A32] uppercase tracking-wider">
                Deep Work Mode
              </span>
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowSettingsDrawer(!showSettingsDrawer)}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-[#EFE8DF] hover:bg-[#FAF7F2] text-slate-700 font-semibold text-xs rounded-xl transition"
            title="Configure Pomodoro loop times"
          >
            <Sliders className="w-3.5 h-3.5 text-[#D96B43]" />
            <span>Pomo Settings</span>
          </button>
          <button
            onClick={handleFinishSession}
            className="flex items-center gap-1.5 px-4 py-2 bg-[#D96B43] hover:bg-[#C85A32] text-white font-bold text-xs rounded-xl shadow-xs transition"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Finish & Return</span>
          </button>
        </div>
      </header>

      {/* Main Focus Canvas */}
      <main className="flex-1 max-w-6xl w-full mx-auto p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column (5 cols): 3-Phase Pomodoro Timer */}
        <section className="lg:col-span-5 flex flex-col gap-4">
          <div className="bg-white rounded-3xl border border-[#EFE8DF] p-6 shadow-xs flex flex-col items-center justify-center text-center space-y-5">
            {/* Phase Selector Tabs */}
            <div className="flex p-1 bg-[#FAF7F2] border border-[#EFE8DF] rounded-2xl w-full justify-between gap-1">
              <button
                onClick={() => handleSwitchPhase("study")}
                className={`flex-1 py-1.5 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 ${
                  currentPhase === "study"
                    ? "bg-[#D96B43] text-white shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <Flame className="w-3.5 h-3.5" />
                <span>Study ({studyMinutes}m)</span>
              </button>
              <button
                onClick={() => handleSwitchPhase("short_break")}
                className={`flex-1 py-1.5 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 ${
                  currentPhase === "short_break"
                    ? "bg-emerald-600 text-white shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <Coffee className="w-3.5 h-3.5" />
                <span>Short ({shortBreakMinutes}m)</span>
              </button>
              <button
                onClick={() => handleSwitchPhase("long_break")}
                className={`flex-1 py-1.5 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 ${
                  currentPhase === "long_break"
                    ? "bg-indigo-600 text-white shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <Zap className="w-3.5 h-3.5" />
                <span>Long ({longBreakMinutes}m)</span>
              </button>
            </div>

            {/* SimplePomo Loop Indicator */}
            <div className="flex items-center justify-between w-full px-2 text-xs text-slate-500">
              <span className="font-semibold text-slate-700">
                Cycle Progress: Round {(completedRounds % roundsBeforeLongBreak) + 1} of {roundsBeforeLongBreak}
              </span>
              <div className="flex items-center gap-1">
                {Array.from({ length: roundsBeforeLongBreak }).map((_, i) => (
                  <span
                    key={i}
                    className={`w-2.5 h-2.5 rounded-full transition-all ${
                      i < completedRounds % roundsBeforeLongBreak
                        ? "bg-[#D96B43]"
                        : i === completedRounds % roundsBeforeLongBreak && currentPhase === "study"
                        ? "bg-[#E0A238] ring-2 ring-[#E0A238]/40"
                        : "bg-slate-200"
                    }`}
                  />
                ))}
              </div>
            </div>

            {/* Countdown Clock Display */}
            <div
              className={`p-8 rounded-3xl text-white w-full flex flex-col items-center justify-center shadow-md relative overflow-hidden transition-colors ${
                currentPhase === "study"
                  ? "bg-[#242B35]"
                  : currentPhase === "short_break"
                  ? "bg-emerald-950"
                  : "bg-indigo-950"
              }`}
            >
              <div className="text-6xl font-black font-mono tracking-wider text-[#E0A238] drop-shadow-xs">
                {formatTime(secondsLeft)}
              </div>
              <span className="text-[11px] text-slate-300 mt-1 font-medium capitalize">
                {isActive
                  ? `✨ ${currentPhase.replace("_", " ")} in progress`
                  : `Paused • Click play to continue ${currentPhase.replace("_", " ")}`}
              </span>

              {/* Linear Progress Bar */}
              <div className="w-full bg-white/20 h-2 rounded-full mt-4 overflow-hidden">
                <div
                  className={`h-full transition-all duration-500 ${
                    currentPhase === "study"
                      ? "bg-gradient-to-r from-[#D96B43] to-[#E0A238]"
                      : currentPhase === "short_break"
                      ? "bg-gradient-to-r from-emerald-400 to-teal-300"
                      : "bg-gradient-to-r from-indigo-400 to-purple-300"
                  }`}
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>

            {/* Controls */}
            <div className="flex flex-col gap-2.5 w-full">
              <div className="flex items-center gap-3 w-full justify-center">
                {!isActive ? (
                  <button
                    onClick={handleStartTimer}
                    className="flex-1 py-3 bg-[#D96B43] hover:bg-[#C85A32] text-white font-bold rounded-2xl text-xs shadow-md shadow-[#D96B43]/20 transition flex items-center justify-center gap-2"
                  >
                    <Play className="w-4 h-4 fill-current" />
                    {secondsLeft < currentDurationSecs ? "Resume" : "Start"}
                  </button>
                ) : (
                  <button
                    onClick={handlePauseTimer}
                    className="flex-1 py-3 bg-slate-700 hover:bg-slate-800 text-white font-bold rounded-2xl text-xs transition flex items-center justify-center gap-2"
                  >
                    <Pause className="w-4 h-4" />
                    Pause
                  </button>
                )}
                <button
                  onClick={handleResetCurrentPhase}
                  className="p-3 bg-[#FAF7F2] hover:bg-[#EFE8DF] border border-[#EFE8DF] text-slate-700 rounded-2xl transition"
                  title="Reset timer"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>

              {/* Loop Toggle */}
              <button
                onClick={() => setIsLoopEnabled(!isLoopEnabled)}
                className={`w-full py-2 px-3 rounded-xl text-xs font-semibold border flex items-center justify-center gap-2 transition ${
                  isLoopEnabled
                    ? "bg-[#FAF1EC] border-[#D96B43] text-[#D96B43] shadow-xs"
                    : "bg-[#FAF7F2] border-[#EFE8DF] text-[#6B7280] hover:bg-[#EFE8DF]"
                }`}
              >
                <RotateCcw className={`w-3.5 h-3.5 ${isLoopEnabled ? "text-[#D96B43]" : ""}`} />
                <span>
                  {isLoopEnabled
                    ? `Auto-Transition Loop Active (${completedRounds} completed)`
                    : "Enable Auto-Transition Loop"}
                </span>
              </button>
            </div>
          </div>

          {/* SimplePomo Configuration Drawer */}
          {showSettingsDrawer && (
            <div className="bg-white rounded-3xl border border-[#EFE8DF] p-5 shadow-xs space-y-3 animate-in fade-in duration-200">
              <h3 className="text-xs font-bold text-[#242B35] flex items-center gap-1.5">
                <Sliders className="w-4 h-4 text-[#D96B43]" />
                Pomodoro Interval Settings
              </h3>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">Study (min)</label>
                  <input
                    type="number"
                    min={5}
                    max={120}
                    value={studyMinutes}
                    onChange={(e) => {
                      const v = Number(e.target.value);
                      setStudyMinutes(v);
                      if (currentPhase === "study") setSecondsLeft(v * 60);
                    }}
                    className="w-full px-2.5 py-1.5 border border-[#EFE8DF] rounded-xl text-xs font-bold"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">Short Break</label>
                  <input
                    type="number"
                    min={1}
                    max={30}
                    value={shortBreakMinutes}
                    onChange={(e) => {
                      const v = Number(e.target.value);
                      setShortBreakMinutes(v);
                      if (currentPhase === "short_break") setSecondsLeft(v * 60);
                    }}
                    className="w-full px-2.5 py-1.5 border border-[#EFE8DF] rounded-xl text-xs font-bold"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">Long Break</label>
                  <input
                    type="number"
                    min={5}
                    max={60}
                    value={longBreakMinutes}
                    onChange={(e) => {
                      const v = Number(e.target.value);
                      setLongBreakMinutes(v);
                      if (currentPhase === "long_break") setSecondsLeft(v * 60);
                    }}
                    className="w-full px-2.5 py-1.5 border border-[#EFE8DF] rounded-xl text-xs font-bold"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Long Break Frequency: Every {roundsBeforeLongBreak} rounds
                </label>
                <input
                  type="range"
                  min={2}
                  max={6}
                  value={roundsBeforeLongBreak}
                  onChange={(e) => setRoundsBeforeLongBreak(Number(e.target.value))}
                  className="w-full accent-[#D96B43]"
                />
              </div>
            </div>
          )}

          {/* Friction & Focus Check-in */}
          <div className="bg-white rounded-3xl border border-[#EFE8DF] p-5 shadow-xs space-y-3">
            <h3 className="text-xs font-bold text-[#242B35] flex items-center gap-1.5">
              <Coffee className="w-4 h-4 text-[#D96B43]" />
              Energy & Friction Log
            </h3>
            <div className="grid grid-cols-2 gap-2">
              {[
                "In the flow / focused",
                "Distracted by phone",
                "Stuck on concept",
                "Low energy / tired"
              ].map((f) => (
                <button
                  key={f}
                  onClick={() => setSelectedFriction(f)}
                  className={`p-2.5 rounded-xl text-[11px] font-bold text-center border transition ${
                    selectedFriction === f
                      ? "bg-[#FBECE6] border-[#D96B43] text-[#C85A32]"
                      : "bg-[#FAF7F2] border-[#EFE8DF] text-slate-700 hover:bg-white"
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
            <input
              type="text"
              placeholder="Session notes (e.g., solved problems 1 through 3)..."
              value={frictionNote}
              onChange={(e) => setFrictionNote(e.target.value)}
              className="w-full px-3.5 py-2 bg-[#FAF7F2] border border-[#EFE8DF] rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-[#D96B43]/20"
            />
          </div>
        </section>

        {/* Right Column (7 cols): Micro-steps + Socratic Deep Work AI Coach */}
        <section className="lg:col-span-7 flex flex-col gap-5">
          {/* Active Assignment & Steps */}
          <div className="bg-white rounded-3xl border border-[#EFE8DF] p-6 shadow-xs space-y-4">
            <div>
              <label className="block text-xs font-bold text-[#242B35] mb-2">
                Choose Assignment to Work On:
              </label>
              <select
                value={selectedAssignmentId}
                onChange={(e) => setSelectedAssignmentId(e.target.value)}
                className="w-full px-4 py-2.5 bg-[#FAF7F2] border border-[#EFE8DF] rounded-2xl text-xs font-bold text-[#242B35] focus:outline-none focus:ring-2 focus:ring-[#D96B43]/20"
              >
                {assignments.map((as) => (
                  <option key={as.id} value={as.id}>
                    {as.title} • Due {as.dueDay} ({as.steps.filter((s) => s.status === "done").length}/{as.steps.length} steps done)
                  </option>
                ))}
              </select>
            </div>

            {currentAssignment && (
              <div className="space-y-3 pt-2">
                <div className="flex items-center justify-between border-b border-[#EFE8DF] pb-3">
                  <div>
                    <h2 className="text-sm font-bold text-[#242B35]">
                      {currentAssignment.title}
                    </h2>
                    <span className="text-[11px] text-slate-500">
                      Check off steps as you complete them. Log whether each took less, about, or more time than planned.
                    </span>
                  </div>
                  <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-[#E6F0F0] text-[#3B7070]">
                    {currentAssignment.steps.filter((s) => s.status === "done").length} / {currentAssignment.steps.length} Complete
                  </span>
                </div>

                <div className="space-y-2.5 max-h-[300px] overflow-y-auto pr-1">
                  {currentAssignment.steps.map((st) => (
                    <div
                      key={st.id}
                      className={`p-3.5 rounded-2xl border transition flex flex-col gap-2 ${
                        st.status === "done"
                          ? "bg-emerald-50/60 border-emerald-200"
                          : "bg-[#FAF7F2] border-[#EFE8DF]"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-3">
                          <input
                            type="checkbox"
                            checked={st.status === "done"}
                            onChange={() => onToggleStepDone(st.id)}
                            className="mt-1 rounded text-[#D96B43] focus:ring-[#D96B43] h-4 w-4 cursor-pointer"
                          />
                          <div>
                            <p
                              className={`text-xs font-bold ${
                                st.status === "done"
                                  ? "line-through text-slate-400"
                                  : "text-[#242B35]"
                              }`}
                            >
                              {st.title}
                            </p>
                            <span className="text-[10px] text-slate-500 font-mono">
                              Estimated: {st.estimatedMins} minutes
                            </span>
                          </div>
                        </div>

                        {st.status === "done" && (
                          <div className="flex items-center gap-1 shrink-0">
                            <span className="text-[10px] text-slate-500 font-medium mr-1">Time:</span>
                            {(["less", "about", "more"] as const).map((chk) => (
                              <button
                                key={chk}
                                onClick={() => onRecordTimeCheck(st.id, chk)}
                                className={`px-2 py-1 rounded-lg text-[10px] font-bold capitalize transition ${
                                  st.actualTimeCheck === chk
                                    ? "bg-emerald-600 text-white shadow-2xs"
                                    : "bg-white border border-[#EFE8DF] text-slate-600 hover:bg-[#FAF7F2]"
                                }`}
                              >
                                {chk}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Socratic Deep Work Learning Assistant */}
          <div className="bg-white rounded-3xl border border-[#EFE8DF] p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-[#FBECE6] text-[#D96B43] flex items-center justify-center font-bold">
                  <Lightbulb className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-xs font-bold text-[#242B35]">
                    Socratic Learning Coach
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Stuck on a concept or prompt? Get scaffolding, hints & study tricks without direct answers.
                  </p>
                </div>
              </div>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700">
                Cognitive Scaffolding
              </span>
            </div>

            {/* Prompt and Attachment Input */}
            <div className="space-y-2">
              <textarea
                rows={3}
                placeholder="What part are you finding difficult? (e.g. 'I don't understand how to set up the integral' or 'How do I structure the thesis?')"
                value={socraticQuery}
                onChange={(e) => setSocraticQuery(e.target.value)}
                className="w-full p-3 bg-[#FAF7F2] border border-[#EFE8DF] rounded-2xl text-xs focus:outline-none focus:ring-2 focus:ring-[#D96B43]/20 resize-none font-medium text-[#242B35]"
              />

              <div className="flex items-center justify-between gap-2">
                <label className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-dashed border-[#EFE8DF] text-[11px] font-medium text-slate-600 hover:bg-[#FAF7F2] cursor-pointer">
                  <UploadCloud className="w-3.5 h-3.5 text-[#D96B43]" />
                  <span>{uploadedImageName || "Attach Problem / Screenshot"}</span>
                  <input
                    type="file"
                    accept="image/*,.pdf,.txt"
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                </label>

                <button
                  onClick={handleAskSocraticCoach}
                  disabled={isAskingSocratic || !socraticQuery.trim()}
                  className="px-4 py-2 bg-[#D96B43] hover:bg-[#C85A32] disabled:opacity-50 text-white font-bold text-xs rounded-xl transition flex items-center gap-1.5 shadow-xs"
                >
                  {isAskingSocratic ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Thinking...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-3.5 h-3.5" />
                      <span>Get Socratic Hint</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Socratic Response Display */}
            {socraticResponse && (
              <div className="p-4 rounded-2xl bg-gradient-to-br from-[#FFF9F5] to-[#FDF8F3] border border-[#EFE8DF] space-y-3 animate-in fade-in duration-200">
                <div className="space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#D96B43]">
                    Guiding Hint & Thought Process:
                  </span>
                  <p className="text-xs text-slate-800 leading-relaxed whitespace-pre-line font-medium">
                    {socraticResponse.hint}
                  </p>
                </div>

                {socraticResponse.conceptBreakdown?.length > 0 && (
                  <div className="space-y-1.5 pt-1">
                    <span className="text-[10px] font-bold text-slate-600">Key Sub-Concepts:</span>
                    <ul className="list-disc list-inside space-y-1 text-xs text-slate-700">
                      {socraticResponse.conceptBreakdown.map((item, i) => (
                        <li key={i}>{item}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {socraticResponse.studyTrick && (
                  <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 flex items-start gap-2">
                    <Lightbulb className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-amber-800">
                        Cognitive Study Trick
                      </span>
                      <p className="text-[11px] text-amber-900 font-medium">
                        {socraticResponse.studyTrick}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </section>
      </main>

      {/* Celebration Modal when student finishes study session */}
      {showCelebration && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl border border-[#EFE8DF] p-6 text-center space-y-4 animate-in zoom-in-95 duration-200">
            <div className="w-16 h-16 rounded-3xl bg-gradient-to-tr from-[#D96B43] to-[#E0A238] mx-auto flex items-center justify-center text-white shadow-lg shadow-[#D96B43]/25 animate-bounce">
              <Sparkles className="w-8 h-8" />
            </div>

            <div className="space-y-1.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#D96B43] bg-[#FBECE6] px-2.5 py-0.5 rounded-full">
                Study Session Concluded
              </span>
              <h3 className="text-xl font-extrabold text-[#242B35]">
                Fantastic Job, Student! 🎉
              </h3>
              <p className="text-xs text-[#6B7280] leading-relaxed">
                You completed {completedRounds} Pomodoro round{completedRounds === 1 ? "" : "s"} of intentional focus without cramming. Consistent micro-sessions compound into extraordinary mastery.
              </p>
            </div>

            <div className="p-3.5 bg-[#FAF7F2] rounded-2xl border border-[#EFE8DF] grid grid-cols-2 gap-2 text-left text-xs">
              <div>
                <span className="text-[10px] text-[#6B7280] font-semibold uppercase">Focus Time</span>
                <p className="text-sm font-bold text-[#242B35]">
                  {Math.max(1, Math.round((currentDurationSecs - secondsLeft) / 60) + completedRounds * studyMinutes)} mins
                </p>
              </div>
              <div>
                <span className="text-[10px] text-[#6B7280] font-semibold uppercase">Energy Check</span>
                <p className="text-xs font-semibold text-[#D96B43] truncate">
                  {selectedFriction}
                </p>
              </div>
            </div>

            <button
              onClick={handleConfirmExit}
              className="w-full py-3 bg-[#D96B43] hover:bg-[#C85A32] text-white font-bold rounded-2xl text-xs shadow-md shadow-[#D96B43]/20 transition flex items-center justify-center gap-2"
            >
              <span>Return to Workspace</span>
              <CheckCircle2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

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
  Laptop
} from "lucide-react";
import { Assignment, AssignmentStep, StudyBlock } from "@/types/domain";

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

  // Timer state (seconds)
  const [timerDurationMins, setTimerDurationMins] = useState<number>(25);
  const [secondsLeft, setSecondsLeft] = useState<number>(25 * 60);
  const [isActive, setIsActive] = useState<boolean>(false);
  const [sessionCompleted, setSessionCompleted] = useState<boolean>(false);
  const [isLoopEnabled, setIsLoopEnabled] = useState<boolean>(false);
  const [loopCount, setLoopCount] = useState<number>(0);
  const [showCelebration, setShowCelebration] = useState<boolean>(false);

  // Friction state
  const [selectedFriction, setSelectedFriction] = useState<string>("In the flow / focused");
  const [frictionNote, setFrictionNote] = useState<string>("");

  useEffect(() => {
    if (!selectedAssignmentId && assignments.length > 0) {
      setSelectedAssignmentId(assignments[0].id);
    }
  }, [assignments, selectedAssignmentId]);

  // Timer countdown
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (isActive && secondsLeft > 0) {
      interval = setInterval(() => {
        setSecondsLeft((prev) => prev - 1);
      }, 1000);
    } else if (secondsLeft === 0 && isActive) {
      if (isLoopEnabled) {
        setLoopCount((prev) => prev + 1);
        setSecondsLeft(timerDurationMins * 60);
      } else {
        setIsActive(false);
        setSessionCompleted(true);
        if (interval) clearInterval(interval);
      }
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isActive, secondsLeft, isLoopEnabled, timerDurationMins]);

  const currentAssignment = assignments.find((a) => a.id === selectedAssignmentId);

  const handleStartTimer = () => setIsActive(true);
  const handlePauseTimer = () => setIsActive(false);
  const handleResetTimer = (mins: number = timerDurationMins) => {
    setIsActive(false);
    setTimerDurationMins(mins);
    setSecondsLeft(mins * 60);
    setSessionCompleted(false);
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  const progressPct = Math.min(
    100,
    Math.round(((timerDurationMins * 60 - secondsLeft) / (timerDurationMins * 60)) * 100)
  );

  const handleFinishSession = () => {
    setShowCelebration(true);
  };

  const handleConfirmExit = () => {
    const minsSpent = Math.round((timerDurationMins * 60 - secondsLeft) / 60);
    if (onSessionComplete) {
      onSessionComplete(Math.max(1, minsSpent), selectedFriction);
    }
    onBackToDashboard();
  };

  return (
    <div className="flex flex-col h-full overflow-y-auto bg-[#FAF7F2] text-[#242B35] font-sans pb-24">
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
            onClick={handleFinishSession}
            className="flex items-center gap-1.5 px-4 py-2 bg-[#D96B43] hover:bg-[#C85A32] text-white font-bold text-xs rounded-xl shadow-xs transition"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Finish & Return</span>
          </button>
        </div>
      </header>

      {/* Main Focus Canvas */}
      <main className="flex-1 max-w-5xl w-full mx-auto p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column (5 cols): Large Focus Timer Card */}
        <section className="lg:col-span-5 flex flex-col gap-4">
          <div className="bg-white rounded-3xl border border-[#EFE8DF] p-6 shadow-xs flex flex-col items-center justify-center text-center space-y-6">
            {/* Student Focus Icon Header */}
            <div className="flex items-center justify-center gap-2">
              <span className="w-10 h-10 rounded-2xl bg-[#FBECE6] flex items-center justify-center text-[#D96B43]">
                <Flame className="w-6 h-6" />
              </span>
              <div className="text-left">
                <span className="text-[10px] font-bold text-[#D96B43] uppercase tracking-wider block">
                  Active Sprint
                </span>
                <span className="text-xs font-bold text-[#242B35]">Pomodoro & Focus Timer</span>
              </div>
            </div>

            {/* Duration Selector Chips */}
            <div className="flex flex-wrap gap-1.5 justify-center">
              {[15, 25, 45, 60, 90].map((m) => (
                <button
                  key={m}
                  onClick={() => handleResetTimer(m)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                    timerDurationMins === m
                      ? "bg-[#D96B43] text-white shadow-2xs"
                      : "bg-[#FAF7F2] border border-[#EFE8DF] text-slate-700 hover:bg-[#EFE8DF]"
                  }`}
                >
                  {m}m
                </button>
              ))}
            </div>

            {/* Countdown Clock (Collegiate Analog/Digital Warm Look) */}
            <div className="p-8 rounded-3xl bg-[#242B35] text-white w-full flex flex-col items-center justify-center shadow-md relative overflow-hidden">
              <div className="text-6xl font-black font-mono tracking-wider text-[#E0A238] drop-shadow-xs">
                {formatTime(secondsLeft)}
              </div>
              <span className="text-[11px] text-slate-300 mt-1 font-medium">
                {isActive ? "✨ Focus in progress" : "Ready when you are"}
              </span>

              {/* Linear Progress Indicator */}
              <div className="w-full bg-slate-700 h-2 rounded-full mt-4 overflow-hidden">
                <div
                  className="bg-gradient-to-r from-[#D96B43] to-[#E0A238] h-full transition-all duration-500"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>

            {/* Timer Controls */}
            <div className="flex flex-col gap-2.5 w-full">
              <div className="flex items-center gap-3 w-full justify-center">
                {!isActive ? (
                  <button
                    onClick={handleStartTimer}
                    className="flex-1 py-3 bg-[#D96B43] hover:bg-[#C85A32] text-white font-bold rounded-2xl text-xs shadow-md shadow-[#D96B43]/20 transition flex items-center justify-center gap-2"
                  >
                    <Play className="w-4 h-4 fill-current" />
                    {secondsLeft < timerDurationMins * 60 ? "Resume Focus" : "Start Focus Timer"}
                  </button>
                ) : (
                  <button
                    onClick={handlePauseTimer}
                    className="flex-1 py-3 bg-slate-700 hover:bg-slate-800 text-white font-bold rounded-2xl text-xs transition flex items-center justify-center gap-2"
                  >
                    <Pause className="w-4 h-4" />
                    Pause Timer
                  </button>
                )}
                <button
                  onClick={() => handleResetTimer(timerDurationMins)}
                  className="p-3 bg-[#FAF7F2] hover:bg-[#EFE8DF] border border-[#EFE8DF] text-slate-700 rounded-2xl transition"
                  title="Reset timer"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>

              {/* Pomodoro Loop Option */}
              <button
                onClick={() => setIsLoopEnabled(!isLoopEnabled)}
                className={`w-full py-2 px-3 rounded-xl text-xs font-semibold border flex items-center justify-center gap-2 transition ${
                  isLoopEnabled
                    ? "bg-[#FAF1EC] border-[#D96B43] text-[#D96B43] shadow-xs"
                    : "bg-[#FAF7F2] border-[#EFE8DF] text-[#6B7280] hover:bg-[#EFE8DF]"
                }`}
                title="Automatically loop Pomodoro rounds"
              >
                <RotateCcw className={`w-3.5 h-3.5 ${isLoopEnabled ? "animate-spin text-[#D96B43]" : ""}`} />
                <span>
                  {isLoopEnabled
                    ? `Pomodoro Auto-Loop: Active (Round #${loopCount + 1})`
                    : "Enable Pomodoro Auto-Loop"}
                </span>
              </button>
            </div>
          </div>

          {/* Friction & Focus Check-in */}
          <div className="bg-white rounded-3xl border border-[#EFE8DF] p-5 shadow-xs space-y-3">
            <h3 className="text-xs font-bold text-[#242B35] flex items-center gap-1.5">
              <Coffee className="w-4 h-4 text-[#D96B43]" />
              Energy & Focus Check-in
            </h3>
            <p className="text-[11px] text-slate-500">
              Track how your focus session went so Allearna can calibrate your upcoming study blocks.
            </p>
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
              placeholder="Session notes (e.g., finished first 2 sections)..."
              value={frictionNote}
              onChange={(e) => setFrictionNote(e.target.value)}
              className="w-full px-3.5 py-2 bg-[#FAF7F2] border border-[#EFE8DF] rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-[#D96B43]/20"
            />
          </div>
        </section>

        {/* Right Column (7 cols): Active Assignment & Micro-Steps Checklist */}
        <section className="lg:col-span-7 flex flex-col gap-4">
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

                <div className="space-y-2.5 max-h-[460px] overflow-y-auto pr-1">
                  {currentAssignment.steps.map((st, idx) => (
                    <div
                      key={st.id}
                      className={`p-4 rounded-2xl border transition flex flex-col gap-2 ${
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

                        {/* Actual Time Calibration Check */}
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
                You dedicated time to focused, intentional study without cramming. Consistent micro-sessions compound into extraordinary mastery.
              </p>
            </div>

            <div className="p-3.5 bg-[#FAF7F2] rounded-2xl border border-[#EFE8DF] grid grid-cols-2 gap-2 text-left text-xs">
              <div>
                <span className="text-[10px] text-[#6B7280] font-semibold uppercase">Focus Time</span>
                <p className="text-sm font-bold text-[#242B35]">
                  {Math.max(1, Math.round((timerDurationMins * 60 - secondsLeft) / 60))} mins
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

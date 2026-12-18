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
  X,
  Smile,
  Meh,
  Frown,
  ThumbsUp,
  Award
} from "lucide-react";
import { Assignment, AssignmentStep, StudyBlock } from "@/types/domain";

interface FocusWorkModalProps {
  isOpen: boolean;
  assignments: Assignment[];
  studyBlocks: StudyBlock[];
  onClose: () => void;
  onToggleStepDone: (stepId: string) => void;
  onRecordTimeCheck: (stepId: string, check: "less" | "about" | "more") => void;
  onSessionComplete?: (minsSpent: number, friction: string) => void;
}

export const FocusWorkModal: React.FC<FocusWorkModalProps> = ({
  isOpen,
  assignments,
  studyBlocks,
  onClose,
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

  // Friction state
  const [selectedFriction, setSelectedFriction] = useState<string>("In the flow / focused");
  const [frictionNote, setFrictionNote] = useState<string>("");

  useEffect(() => {
    if (!isOpen) {
      setIsActive(false);
      return;
    }
    if (!selectedAssignmentId && assignments.length > 0) {
      setSelectedAssignmentId(assignments[0].id);
    }
  }, [isOpen, assignments, selectedAssignmentId]);

  // Timer countdown
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (isActive && secondsLeft > 0) {
      interval = setInterval(() => {
        setSecondsLeft((prev) => prev - 1);
      }, 1000);
    } else if (secondsLeft === 0 && isActive) {
      setIsActive(false);
      setSessionCompleted(true);
      if (interval) clearInterval(interval);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isActive, secondsLeft]);

  if (!isOpen) return null;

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
    const minsSpent = Math.round((timerDurationMins * 60 - secondsLeft) / 60);
    if (onSessionComplete) {
      onSessionComplete(Math.max(1, minsSpent), selectedFriction);
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
      <div className="relative w-full max-w-xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh] animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 bg-gradient-to-r from-amber-50/70 via-white to-orange-50/50 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-2xl bg-amber-500 flex items-center justify-center text-white shadow-md shadow-amber-200">
              <Flame className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">Step 4: Do Work (Focus Session)</h2>
              <p className="text-xs text-slate-500">Deep work timer, real-time checklist & friction tracker</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 rounded-xl hover:bg-slate-100 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto space-y-6 text-xs text-slate-700">
          {/* Target Task Selector */}
          <div>
            <label className="block text-xs font-semibold text-slate-800 mb-1.5">
              Select Assignment to Work On:
            </label>
            <select
              value={selectedAssignmentId}
              onChange={(e) => setSelectedAssignmentId(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
            >
              {assignments.map((as) => (
                <option key={as.id} value={as.id}>
                  {as.title} (Due {as.dueDay}, {as.steps.filter((s) => s.status === "done").length}/{as.steps.length} steps done)
                </option>
              ))}
            </select>
          </div>

          {/* Focus Timer Card */}
          <div className="p-5 rounded-2xl bg-gradient-to-b from-slate-900 to-slate-800 text-white flex flex-col items-center justify-center space-y-4 shadow-lg shadow-slate-200">
            {/* Quick Duration Chips */}
            <div className="flex gap-2">
              {[15, 25, 45, 60, 90].map((m) => (
                <button
                  key={m}
                  onClick={() => handleResetTimer(m)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition ${
                    timerDurationMins === m
                      ? "bg-amber-500 text-slate-950"
                      : "bg-slate-700/60 hover:bg-slate-700 text-slate-300"
                  }`}
                >
                  {m}m
                </button>
              ))}
            </div>

            {/* Countdown Display */}
            <div className="text-5xl font-black tracking-wider font-mono text-amber-400">
              {formatTime(secondsLeft)}
            </div>

            {/* Progress Bar */}
            <div className="w-full max-w-xs bg-slate-700 h-2 rounded-full overflow-hidden">
              <div
                className="bg-amber-400 h-full transition-all duration-500"
                style={{ width: `${progressPct}%` }}
              />
            </div>

            {/* Controls */}
            <div className="flex items-center gap-3">
              {!isActive ? (
                <button
                  onClick={handleStartTimer}
                  className="px-6 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl text-xs shadow-md shadow-amber-500/20 transition flex items-center gap-2"
                >
                  <Play className="w-4 h-4 fill-current" />
                  {secondsLeft < timerDurationMins * 60 ? "Resume Focus" : "Start Focus"}
                </button>
              ) : (
                <button
                  onClick={handlePauseTimer}
                  className="px-6 py-2.5 bg-slate-700 hover:bg-slate-600 text-white font-bold rounded-xl text-xs transition flex items-center gap-2"
                >
                  <Pause className="w-4 h-4" />
                  Pause
                </button>
              )}
              <button
                onClick={() => handleResetTimer(timerDurationMins)}
                className="p-2.5 bg-slate-700 hover:bg-slate-600 text-slate-300 rounded-xl transition"
                title="Reset timer"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Active Steps Checklist */}
          {currentAssignment && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold text-slate-900">
                  Micro-Steps for {currentAssignment.title}
                </h4>
                <span className="text-[11px] text-slate-500">
                  Click to check off as you work
                </span>
              </div>

              <div className="space-y-2 max-h-48 overflow-y-auto">
                {currentAssignment.steps.map((st) => (
                  <div
                    key={st.id}
                    className={`p-3 rounded-xl border transition ${
                      st.status === "done"
                        ? "bg-emerald-50/70 border-emerald-200"
                        : "bg-slate-50/90 border-slate-200"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-start gap-2.5">
                        <input
                          type="checkbox"
                          checked={st.status === "done"}
                          onChange={() => onToggleStepDone(st.id)}
                          className="mt-0.5 rounded text-indigo-600 focus:ring-indigo-500 h-4 w-4 cursor-pointer"
                        />
                        <div>
                          <p
                            className={`text-xs font-medium ${
                              st.status === "done"
                                ? "line-through text-slate-400"
                                : "text-slate-800"
                            }`}
                          >
                            {st.title}
                          </p>
                          <span className="text-[10px] text-slate-500 font-mono">
                            Est: {st.estimatedMins}m
                          </span>
                        </div>
                      </div>

                      {/* Actual Time Check (D4 Calibration Requirement) */}
                      {st.status === "done" && (
                        <div className="flex items-center gap-1">
                          <span className="text-[10px] text-slate-500 mr-1">Time:</span>
                          {(["less", "about", "more"] as const).map((chk) => (
                            <button
                              key={chk}
                              onClick={() => onRecordTimeCheck(st.id, chk)}
                              className={`px-2 py-0.5 rounded-md text-[10px] font-semibold transition ${
                                st.actualTimeCheck === chk
                                  ? "bg-emerald-600 text-white shadow-2xs"
                                  : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-100"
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

          {/* Friction Tracker (Feature Requirement: Log what slowed you down) */}
          <div className="p-4 bg-slate-50 border border-slate-200/80 rounded-2xl space-y-2.5">
            <h4 className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
              <AlertCircle className="w-3.5 h-3.5 text-amber-600" />
              Friction & Energy Check-in
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {[
                "In the flow / focused",
                "Distracted by phone/tabs",
                "Stuck on concept/research",
                "Low energy / tired"
              ].map((f) => (
                <button
                  key={f}
                  onClick={() => setSelectedFriction(f)}
                  className={`p-2 rounded-xl text-[10px] font-medium text-center border transition ${
                    selectedFriction === f
                      ? "bg-amber-100/70 border-amber-400 text-amber-950 font-bold"
                      : "bg-white border-slate-200 text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
            <input
              type="text"
              placeholder="Optional notes on this session (e.g., 'Found good sources for section 2')..."
              value={frictionNote}
              onChange={(e) => setFrictionNote(e.target.value)}
              className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs"
            />
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
          <button
            onClick={onClose}
            className="px-4 py-2 border border-slate-200 hover:bg-slate-100 text-slate-700 font-semibold rounded-xl text-xs transition"
          >
            Cancel
          </button>
          <button
            onClick={handleFinishSession}
            className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-xs shadow-md shadow-indigo-200 transition flex items-center gap-1.5"
          >
            <CheckCircle2 className="w-4 h-4" />
            Complete Focus Session
          </button>
        </div>
      </div>
    </div>
  );
};

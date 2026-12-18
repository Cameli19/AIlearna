"use client";

import React, { useState } from "react";
import {
  Compass,
  Award,
  Clock,
  Sparkles,
  TrendingUp,
  Shield,
  Heart,
  CheckCircle2,
  X,
  MessageSquare,
  HelpCircle
} from "lucide-react";
import { Assignment, CoachMode, StudentProfile, StudyBlock } from "@/types/domain";

interface WeeklyReflectModalProps {
  isOpen: boolean;
  profile: StudentProfile;
  assignments: Assignment[];
  studyBlocks: StudyBlock[];
  onClose: () => void;
  onSaveReflection: (reflectionNotes: string, suggestedBufferPct: number) => void;
}

export const WeeklyReflectModal: React.FC<WeeklyReflectModalProps> = ({
  isOpen,
  profile,
  assignments,
  studyBlocks,
  onClose,
  onSaveReflection
}) => {
  const [reflectionText, setReflectionText] = useState("");
  const [satisfactionRating, setSatisfactionRating] = useState<number>(4);

  if (!isOpen) return null;

  // Calculate statistics
  const totalSteps = assignments.flatMap((a) => a.steps);
  const doneSteps = totalSteps.filter((s) => s.status === "done");
  const timeChecks = doneSteps.map((s) => s.actualTimeCheck).filter(Boolean);

  const moreCount = timeChecks.filter((c) => c === "more").length;
  const aboutCount = timeChecks.filter((c) => c === "about").length;
  const lessCount = timeChecks.filter((c) => c === "less").length;

  const totalPlannedMins = studyBlocks
    .filter((b) => !b.isProtectedRest)
    .reduce((acc, b) => acc + (b.durationMins || 60), 0);
  const plannedHours = (totalPlannedMins / 60).toFixed(1);

  const completedMins = doneSteps.reduce((acc, s) => acc + s.estimatedMins, 0);
  const actualHours = (completedMins / 60).toFixed(1);

  // Calibration insight
  let calibrationAdvice = "Your time estimates are well-balanced! Maintain your current pacing.";
  let suggestedBuffer = 12;
  if (moreCount > aboutCount) {
    calibrationAdvice =
      "You tended to underestimate task duration by ~20%. Allearna recommends adding a 15% buffer (+15m) to upcoming assignments.";
    suggestedBuffer = 20;
  } else if (lessCount > aboutCount) {
    calibrationAdvice =
      "You worked faster than anticipated! You can comfortably trim 10–15 minutes from future reading steps to free up downtime.";
    suggestedBuffer = 8;
  }

  const handleSave = () => {
    onSaveReflection(reflectionText, suggestedBuffer);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
      <div className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh] animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 bg-gradient-to-r from-emerald-50/70 via-white to-teal-50/50 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-2xl bg-emerald-600 flex items-center justify-center text-white shadow-md shadow-emerald-200">
              <Compass className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">Step 6: Weekly Reflection & Calibration</h2>
              <p className="text-xs text-slate-500">
                Retrospective review, time calibration insights & rest celebration
              </p>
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
          {/* Key Metric Highlights */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3.5 rounded-2xl bg-indigo-50/80 border border-indigo-100 text-center">
              <span className="text-[10px] font-semibold text-indigo-700 uppercase tracking-wide">
                Planned Study
              </span>
              <div className="text-xl font-extrabold text-indigo-950 mt-1">{plannedHours}h</div>
              <span className="text-[10px] text-slate-500">across {studyBlocks.filter((b) => !b.isProtectedRest).length} blocks</span>
            </div>

            <div className="p-3.5 rounded-2xl bg-emerald-50/80 border border-emerald-100 text-center">
              <span className="text-[10px] font-semibold text-emerald-700 uppercase tracking-wide">
                Completed Hours
              </span>
              <div className="text-xl font-extrabold text-emerald-950 mt-1">{actualHours}h</div>
              <span className="text-[10px] text-slate-500">{doneSteps.length} steps checked off</span>
            </div>

            <div className="p-3.5 rounded-2xl bg-purple-50/80 border border-purple-100 text-center">
              <span className="text-[10px] font-semibold text-purple-700 uppercase tracking-wide">
                Protected Downtime
              </span>
              <div className="text-xl font-extrabold text-purple-950 mt-1">100%</div>
              <span className="text-[10px] text-slate-500">Sunday rest held</span>
            </div>

            <div className="p-3.5 rounded-2xl bg-amber-50/80 border border-amber-100 text-center">
              <span className="text-[10px] font-semibold text-amber-700 uppercase tracking-wide">
                Calibration Checks
              </span>
              <div className="text-xl font-extrabold text-amber-950 mt-1">{timeChecks.length}</div>
              <span className="text-[10px] text-slate-500">variance data points</span>
            </div>
          </div>

          {/* Time Calibration Insight Card */}
          <div className="p-4 rounded-2xl bg-gradient-to-r from-slate-900 to-indigo-950 text-white space-y-2 shadow-sm">
            <div className="flex items-center gap-2 font-bold text-xs text-amber-300">
              <TrendingUp className="w-4 h-4" />
              <span>Time Estimation Calibration Insight</span>
            </div>
            <p className="text-xs text-slate-200 leading-relaxed font-medium">
              {calibrationAdvice}
            </p>
            <div className="flex items-center gap-3 pt-1 text-[11px] text-slate-400">
              <span>Took less: <strong>{lessCount}</strong></span>
              <span>•</span>
              <span>Took as planned: <strong>{aboutCount}</strong></span>
              <span>•</span>
              <span>Took more: <strong>{moreCount}</strong></span>
            </div>
          </div>

          {/* Mode-Specific Guided Prompt */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3">
            <div className="flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-emerald-600" />
              <h4 className="font-bold text-xs text-slate-900">
                {profile.mode === "collaborative"
                  ? "Coach Guided Retrospective Questions"
                  : "Student-Led Executive Function Audit"}
              </h4>
            </div>

            {profile.mode === "collaborative" ? (
              <ul className="space-y-1.5 text-slate-600 list-disc list-inside text-[11px]">
                <li>Which study session was easiest to initiate, and what helped you start?</li>
                <li>Did your work shifts or class schedule leave enough recovery time?</li>
                <li>Would you like Allearna to adjust your default session duration or travel buffers?</li>
              </ul>
            ) : (
              <ul className="space-y-1.5 text-slate-600 list-disc list-inside text-[11px]">
                <li>Did your self-authored blocks protect adequate travel padding between events?</li>
                <li>Were any blocks scheduled for longer than 90 minutes without a break?</li>
                <li>What would you adjust in your planning process for next week?</li>
              </ul>
            )}

            <div>
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                Your Reflection Notes:
              </label>
              <textarea
                rows={3}
                placeholder="Write a brief takeaway from this week (e.g. 'Breaking down the bio lab made starting on Wednesday much less stressful')..."
                value={reflectionText}
                onChange={(e) => setReflectionText(e.target.value)}
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              />
            </div>
          </div>

          {/* Protected Rest Celebration */}
          <div className="p-3.5 rounded-2xl bg-emerald-50/80 border border-emerald-200 flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-emerald-600 flex items-center justify-center text-white shrink-0">
              <Heart className="w-4 h-4 fill-current" />
            </div>
            <div>
              <h5 className="font-bold text-xs text-emerald-950">Rest Blocks Celebrated</h5>
              <p className="text-[11px] text-emerald-800 leading-relaxed">
                You never compromised your sleep or protected Sunday downtime. Sustainable pacing beats heroic all-nighters every time!
              </p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
          <button
            onClick={onClose}
            className="px-4 py-2 border border-slate-200 hover:bg-slate-100 text-slate-700 font-semibold rounded-xl text-xs transition"
          >
            Close
          </button>
          <button
            onClick={handleSave}
            className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs shadow-md shadow-emerald-200 transition flex items-center gap-1.5"
          >
            <CheckCircle2 className="w-4 h-4" />
            Save Reflection & Calibrate
          </button>
        </div>
      </div>
    </div>
  );
};

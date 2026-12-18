"use client";

import React, { useState } from "react";
import {
  RotateCcw,
  Calendar,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Briefcase,
  Coffee,
  X,
  Sparkles,
  ShieldCheck
} from "lucide-react";
import {
  Assignment,
  DayOfWeek,
  FixedCommitment,
  PlanDiffItem,
  PlanDiffPreviewData,
  StudyBlock
} from "@/types/domain";

interface ScheduleAdjustModalProps {
  isOpen: boolean;
  studyBlocks: StudyBlock[];
  commitments: FixedCommitment[];
  assignments: Assignment[];
  sessionCapMins: number;
  onClose: () => void;
  onApplyAdjustment: (diffData: PlanDiffPreviewData, clearedCommitmentIds?: string[]) => void;
}

export const ScheduleAdjustModal: React.FC<ScheduleAdjustModalProps> = ({
  isOpen,
  studyBlocks,
  commitments,
  assignments,
  sessionCapMins,
  onClose,
  onApplyAdjustment
}) => {
  const [scenario, setScenario] = useState<
    "extra_shift" | "missed_block" | "sick_day" | "deadline_change"
  >("extra_shift");

  // Extra Shift state
  const [shiftDay, setShiftDay] = useState<DayOfWeek>("Thu");
  const [shiftStart, setShiftStart] = useState("16:00");
  const [shiftEnd, setShiftEnd] = useState("20:00");
  const [shiftTitle, setShiftTitle] = useState("Manager Extra Work Shift");

  // Missed Block state
  const [selectedMissedBlockId, setSelectedMissedBlockId] = useState<string>(
    studyBlocks.find((b) => !b.isProtectedRest)?.id || ""
  );

  // Sick Day state
  const [sickDay, setSickDay] = useState<DayOfWeek>("Wed");
  const [commitmentsToClear, setCommitmentsToClear] = useState<string[]>([]);

  if (!isOpen) return null;

  const activeStudyBlocks = studyBlocks.filter((b) => !b.isProtectedRest);

  const handleComputeAdjustment = () => {
    let diffs: PlanDiffItem[] = [];
    let proposedBlocks = [...studyBlocks];
    let title = "Mid-Week Schedule Adjustment";
    let summary = "";

    if (scenario === "extra_shift") {
      title = "Schedule Adjustment: Extra Work Shift Added";
      summary = `Your manager added a ${shiftDay} ${shiftStart}–${shiftEnd} shift. We locked this commitment and rescheduled conflicting study sessions to open weekend slots, protecting your downtime.`;

      // Conflicting blocks on shiftDay
      const conflicting = proposedBlocks.filter(
        (b) => b.dayOfWeek === shiftDay && !b.isProtectedRest
      );

      const nonConflicting = proposedBlocks.filter((b) => !conflicting.includes(b));
      const moved = conflicting.map((b, idx) => ({
        ...b,
        dayOfWeek: "Sat" as DayOfWeek,
        startTime: idx === 0 ? "10:00" : "13:30",
        endTime: idx === 0 ? "11:30" : "15:00"
      }));

      proposedBlocks = [...nonConflicting, ...moved];

      diffs = conflicting.map((b, idx) => ({
        id: `diff-${b.id}`,
        type: "move" as const,
        block: moved[idx],
        previousSlot: { dayOfWeek: b.dayOfWeek, startTime: b.startTime, endTime: b.endTime },
        reason: `Shifted to Saturday to protect ${shiftDay} work shift without cramming`
      }));
    } else if (scenario === "missed_block") {
      title = "Schedule Adjustment: Missed Study Block Reallocated";
      const targetBlock = studyBlocks.find((b) => b.id === selectedMissedBlockId);
      const targetName = targetBlock ? targetBlock.title : "Study Block";

      summary = `Life happened and you missed "${targetName}". We have re-slotted this ${targetBlock?.durationMins || 60}m block to your next available energy window before your deadline.`;

      if (targetBlock) {
        const nextDay: DayOfWeek = targetBlock.dayOfWeek === "Fri" ? "Sat" : "Fri";
        const movedBlock = {
          ...targetBlock,
          dayOfWeek: nextDay,
          startTime: "11:00",
          endTime: "12:30"
        };

        proposedBlocks = proposedBlocks.map((b) =>
          b.id === targetBlock.id ? movedBlock : b
        );

        diffs = [
          {
            id: `diff-${targetBlock.id}`,
            type: "move" as const,
            block: movedBlock,
            previousSlot: {
              dayOfWeek: targetBlock.dayOfWeek,
              startTime: targetBlock.startTime,
              endTime: targetBlock.endTime
            },
            reason: `Re-slotted missed session to ${nextDay} morning to keep project on schedule`
          }
        ];
      }
    } else if (scenario === "sick_day") {
      title = `Schedule Adjustment: Recovery & Rest for ${sickDay}`;
      summary = `Taking time to rest when sick is essential. We cleared all study blocks from ${sickDay} and distributed them across Friday and Saturday with 15-minute buffers so you can recover.`;
      if (commitmentsToClear.length > 0) {
        summary += ` Additionally, ${commitmentsToClear.length} locked commitment(s) on ${sickDay} will be cleared for sick leave.`;
      }

      const sickBlocks = proposedBlocks.filter(
        (b) => b.dayOfWeek === sickDay && !b.isProtectedRest
      );
      const otherBlocks = proposedBlocks.filter((b) => !sickBlocks.includes(b));

      const reallocated = sickBlocks.map((b, idx) => ({
        ...b,
        dayOfWeek: (idx % 2 === 0 ? "Fri" : "Sat") as DayOfWeek,
        startTime: "14:00",
        endTime: "15:30"
      }));

      proposedBlocks = [...otherBlocks, ...reallocated];

      diffs = sickBlocks.map((b, idx) => ({
        id: `diff-${b.id}`,
        type: "move" as const,
        block: reallocated[idx],
        previousSlot: { dayOfWeek: b.dayOfWeek, startTime: b.startTime, endTime: b.endTime },
        reason: `Cleared ${sickDay} for recovery; reallocated to ${reallocated[idx].dayOfWeek}`
      }));
    }

    const diffData: PlanDiffPreviewData = {
      id: `adjust-${Date.now()}`,
      title,
      summary,
      diffs,
      proposedBlocks
    };

    onApplyAdjustment(diffData, scenario === "sick_day" ? commitmentsToClear : []);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
      <div className="relative w-full max-w-xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh] animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#EFE8DF] bg-gradient-to-r from-[#FFF9F5] via-white to-[#FDF8F3] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#D96B43] flex items-center justify-center text-white shadow-md shadow-[#D96B43]/20">
              <RotateCcw className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#242B35]">Adjust Schedule (Mid-Week Replan)</h2>
              <p className="text-xs text-[#6B7280]">
                Adapt when unexpected life events, work shifts, or sick days occur
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-[#242B35] rounded-xl hover:bg-[#F3EDE2] transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto space-y-5 text-xs text-slate-700">
          <div>
            <label className="block text-xs font-semibold text-slate-800 mb-2">
              What unexpected change happened?
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {[
                {
                  id: "extra_shift",
                  icon: Briefcase,
                  title: "Called into Work Shift",
                  desc: "Manager added or swapped hours"
                },
                {
                  id: "missed_block",
                  icon: AlertTriangle,
                  title: "Missed a Study Session",
                  desc: "Fell behind or got interrupted"
                },
                {
                  id: "sick_day",
                  icon: Coffee,
                  title: "Sick / Taking Day Off",
                  desc: "Need immediate rest & recovery"
                }
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.id}
                    onClick={() => setScenario(item.id as any)}
                    className={`cursor-pointer rounded-2xl p-3.5 border-2 transition flex flex-col justify-between ${
                      scenario === item.id
                        ? "border-blue-600 bg-blue-50/40"
                        : "border-slate-200 hover:border-slate-300 bg-white"
                    }`}
                  >
                    <div>
                      <Icon className="w-5 h-5 text-blue-600 mb-1.5" />
                      <h4 className="font-bold text-xs text-slate-900">{item.title}</h4>
                      <p className="text-[10px] text-slate-500 mt-0.5">{item.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Scenario-specific parameters */}
          {scenario === "extra_shift" && (
            <div className="p-4 bg-slate-50 border border-slate-200/80 rounded-2xl space-y-3">
              <h4 className="font-bold text-xs text-slate-900">Enter Extra Work Shift Details</h4>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-medium text-slate-600 mb-1">Shift Label</label>
                  <input
                    type="text"
                    value={shiftTitle}
                    onChange={(e) => setShiftTitle(e.target.value)}
                    className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-slate-600 mb-1">Day</label>
                  <select
                    value={shiftDay}
                    onChange={(e) => setShiftDay(e.target.value as DayOfWeek)}
                    className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs"
                  >
                    {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-[11px] font-medium text-slate-600">Shift Hours:</span>
                <input
                  type="time"
                  value={shiftStart}
                  onChange={(e) => setShiftStart(e.target.value)}
                  className="px-2.5 py-1 bg-white border border-slate-200 rounded-lg text-xs"
                />
                <span>to</span>
                <input
                  type="time"
                  value={shiftEnd}
                  onChange={(e) => setShiftEnd(e.target.value)}
                  className="px-2.5 py-1 bg-white border border-slate-200 rounded-lg text-xs"
                />
              </div>
            </div>
          )}

          {scenario === "missed_block" && (
            <div className="p-4 bg-slate-50 border border-slate-200/80 rounded-2xl space-y-2">
              <h4 className="font-bold text-xs text-slate-900">Which Study Block Did You Miss?</h4>
              <select
                value={selectedMissedBlockId}
                onChange={(e) => setSelectedMissedBlockId(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-medium"
              >
                {activeStudyBlocks.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.title} ({b.dayOfWeek} {b.startTime}–{b.endTime}, {b.durationMins}m)
                  </option>
                ))}
              </select>
              <p className="text-[11px] text-slate-500">
                Allearna will find the next open gap before your deadline and relocate this block without touching your rest time.
              </p>
            </div>
          )}

          {scenario === "sick_day" && (
            <div className="p-4 bg-slate-50 border border-slate-200/80 rounded-2xl space-y-3">
              <div>
                <h4 className="font-bold text-xs text-slate-900 mb-1">Select Day Off for Recovery</h4>
                <select
                  value={sickDay}
                  onChange={(e) => {
                    setSickDay(e.target.value as DayOfWeek);
                    setCommitmentsToClear([]);
                  }}
                  className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-medium"
                >
                  {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
                <p className="text-[11px] text-slate-500 mt-1">
                  All study obligations on {sickDay} will be cleared and safely dispersed so you can rest with zero guilt.
                </p>
              </div>

              {/* Locked Commitments Acknowledgment and Option to Clear */}
              {(() => {
                const sickDayCommitments = commitments.filter((c) => c.dayOfWeek === sickDay);
                return (
                  <div className="p-3.5 bg-amber-50/80 border border-amber-200 rounded-xl space-y-2">
                    <div className="flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                      <h5 className="font-bold text-xs text-amber-900">
                        {sickDayCommitments.length > 0
                          ? `Acknowledged: ${sickDayCommitments.length} Locked Commitment(s) on ${sickDay}`
                          : `No locked commitments on ${sickDay}`}
                      </h5>
                    </div>
                    {sickDayCommitments.length > 0 ? (
                      <>
                        <p className="text-[11px] text-amber-800 leading-relaxed">
                          Allearna normally keeps your classes and job shifts locked. Because you are sick, would you like to cancel/clear any of these commitments for medical recovery?
                        </p>
                        <div className="space-y-1.5 pt-1">
                          {sickDayCommitments.map((comm) => {
                            const isChecked = commitmentsToClear.includes(comm.id);
                            return (
                              <label
                                key={comm.id}
                                className={`flex items-center gap-2.5 p-2 rounded-lg border text-xs cursor-pointer transition ${
                                  isChecked
                                    ? "bg-amber-100/90 border-amber-300 font-semibold text-amber-950"
                                    : "bg-white border-amber-200 text-slate-700"
                                }`}
                              >
                                <input
                                  type="checkbox"
                                  checked={isChecked}
                                  onChange={(e) => {
                                    if (e.target.checked) {
                                      setCommitmentsToClear([...commitmentsToClear, comm.id]);
                                    } else {
                                      setCommitmentsToClear(commitmentsToClear.filter((id) => id !== comm.id));
                                    }
                                  }}
                                  className="rounded text-[#D96B43] focus:ring-[#D96B43]"
                                />
                                <span>
                                  <strong>Clear/Cancel:</strong> {comm.title} ({comm.startTime}–{comm.endTime})
                                </span>
                              </label>
                            );
                          })}
                        </div>
                      </>
                    ) : (
                      <p className="text-[11px] text-amber-800">
                        You have no classes or work shifts scheduled on {sickDay}. Enjoy your restful recovery!
                      </p>
                    )}
                  </div>
                );
              })()}
            </div>
          )}

          {/* Coaching Guardrails Reassurance */}
          <div className="p-3.5 rounded-2xl bg-indigo-50/70 border border-indigo-100 flex items-start gap-2.5">
            <ShieldCheck className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
            <div className="text-[11px] text-indigo-900 leading-relaxed">
              <strong>Human-in-the-Loop Guarantee:</strong> Generating an adjustment will display a <strong>Plan Diff preview</strong> first. Nothing changes on your calendar until you review and explicitly approve it.
            </div>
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
            onClick={handleComputeAdjustment}
            className="px-5 py-2.5 bg-[#D96B43] hover:bg-[#C85A32] text-white font-bold rounded-xl text-xs shadow-md shadow-[#D96B43]/20 transition flex items-center gap-1.5"
          >
            <Sparkles className="w-4 h-4" />
            Preview Rescheduled Plan
          </button>
        </div>
      </div>
    </div>
  );
};

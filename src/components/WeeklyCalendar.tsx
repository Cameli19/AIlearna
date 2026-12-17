"use client";

import React, { useState } from "react";
import {
  Calendar as CalendarIcon,
  Clock,
  Lock,
  Plus,
  Trash2,
  ChevronRight,
  Sparkles,
  Heart,
  UserCheck
} from "lucide-react";
import {
  DayOfWeek,
  DAYS_OF_WEEK,
  FixedCommitment,
  StudyBlock,
  Course,
  CoachMode
} from "@/types/domain";

interface WeeklyCalendarProps {
  commitments: FixedCommitment[];
  studyBlocks: StudyBlock[];
  courses: Course[];
  mode: CoachMode;
  onAddBlockManually: (block: StudyBlock) => void;
  onDeleteBlock: (id: string) => void;
  onTriggerStudentLedReview: () => void;
}

export const WeeklyCalendar: React.FC<WeeklyCalendarProps> = ({
  commitments,
  studyBlocks,
  courses,
  mode,
  onAddBlockManually,
  onDeleteBlock,
  onTriggerStudentLedReview
}) => {
  const [isAddingBlock, setIsAddingBlock] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newDay, setNewDay] = useState<DayOfWeek>("Mon");
  const [newStart, setNewStart] = useState("10:00");
  const [newEnd, setNewEnd] = useState("11:30");

  const getCourseColor = (courseId?: string) => {
    const c = courses.find((x) => x.id === courseId);
    if (!c) return "bg-slate-100 border-slate-300 text-slate-800";
    if (c.color === "indigo") return "bg-indigo-50 border-indigo-200 text-indigo-900";
    if (c.color === "emerald") return "bg-emerald-50 border-emerald-200 text-emerald-900";
    if (c.color === "amber") return "bg-amber-50 border-amber-200 text-amber-900";
    if (c.color === "cyan") return "bg-cyan-50 border-cyan-200 text-cyan-900";
    return "bg-slate-100 border-slate-200 text-slate-800";
  };

  const handleManualAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle) return;
    const [sh, sm] = newStart.split(":").map(Number);
    const [eh, em] = newEnd.split(":").map(Number);
    const dur = eh * 60 + em - (sh * 60 + sm);

    const block: StudyBlock = {
      id: `manual-sb-${Date.now()}`,
      title: newTitle,
      dayOfWeek: newDay,
      startTime: newStart,
      endTime: newEnd,
      durationMins: Math.max(15, dur),
      isStudentAuthored: true
    };
    onAddBlockManually(block);
    setNewTitle("");
    setIsAddingBlock(false);
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm flex flex-col h-full overflow-hidden">
      {/* Calendar Header */}
      <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
        <div className="flex items-center gap-2">
          <CalendarIcon className="w-4 h-4 text-indigo-600" />
          <h2 className="text-sm font-semibold text-slate-900">Weekly Schedule Grid</h2>
          <span className="text-[11px] px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 font-medium">
            Dec 21 – Dec 27
          </span>
        </div>

        <div className="flex items-center gap-2">
          {mode === "student_led" && (
            <button
              onClick={onTriggerStudentLedReview}
              className="text-xs px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-medium rounded-lg shadow-sm transition flex items-center gap-1.5"
            >
              <UserCheck className="w-3.5 h-3.5" />
              Coach Review My Plan (R5)
            </button>
          )}

          <button
            onClick={() => setIsAddingBlock(!isAddingBlock)}
            className="text-xs px-2.5 py-1.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 font-medium rounded-lg shadow-2xs transition flex items-center gap-1"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Block
          </button>
        </div>
      </div>

      {/* Manual Add Form Drawer */}
      {isAddingBlock && (
        <form onSubmit={handleManualAdd} className="p-4 bg-indigo-50/50 border-b border-indigo-100 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-indigo-950">Add Study / Rest Block Manually</span>
            <button
              type="button"
              onClick={() => setIsAddingBlock(false)}
              className="text-xs text-slate-400 hover:text-slate-600"
            >
              Cancel
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 text-xs">
            <input
              type="text"
              placeholder="Block Title (e.g. CS 201 Trees)"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              className="sm:col-span-2 px-3 py-1.5 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500"
              required
            />
            <select
              value={newDay}
              onChange={(e) => setNewDay(e.target.value as DayOfWeek)}
              className="px-2 py-1.5 bg-white border border-slate-200 rounded-lg text-xs"
            >
              {DAYS_OF_WEEK.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
            <div className="flex gap-1">
              <input
                type="time"
                value={newStart}
                onChange={(e) => setNewStart(e.target.value)}
                className="w-1/2 px-2 py-1.5 bg-white border border-slate-200 rounded-lg text-xs"
              />
              <input
                type="time"
                value={newEnd}
                onChange={(e) => setNewEnd(e.target.value)}
                className="w-1/2 px-2 py-1.5 bg-white border border-slate-200 rounded-lg text-xs"
              />
            </div>
          </div>
          <div className="flex justify-end">
            <button
              type="submit"
              className="text-xs px-4 py-1.5 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700 transition"
            >
              Save Block
            </button>
          </div>
        </form>
      )}

      {/* 7-Day Column Grid */}
      <div className="flex-1 overflow-x-auto p-4">
        <div className="grid grid-cols-7 gap-2.5 min-w-[700px] h-full">
          {DAYS_OF_WEEK.map((day) => {
            const dayCommitments = commitments.filter((c) => c.dayOfWeek === day);
            const dayStudyBlocks = studyBlocks.filter((b) => b.dayOfWeek === day);

            return (
              <div
                key={day}
                className="flex flex-col bg-slate-50/70 border border-slate-200/60 rounded-xl p-2 min-h-[380px]"
              >
                {/* Day Header */}
                <div className="text-center pb-2 border-b border-slate-200/50 mb-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-700">
                    {day}
                  </span>
                </div>

                {/* Day Items Stack */}
                <div className="space-y-2 flex-1 overflow-y-auto">
                  {/* Fixed Commitments (Locked S13) */}
                  {dayCommitments.map((comm) => (
                    <div
                      key={comm.id}
                      className="p-2 rounded-lg bg-slate-200/80 border border-slate-300 text-slate-800 text-[11px] relative shadow-2xs group"
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-semibold truncate">{comm.title}</span>
                        <Lock className="w-3 h-3 text-slate-500 shrink-0" />
                      </div>
                      <div className="flex items-center gap-1 text-[10px] text-slate-500 mt-1">
                        <Clock className="w-2.5 h-2.5" />
                        {comm.startTime}–{comm.endTime}
                      </div>
                      <span className="inline-block mt-1 text-[9px] px-1.5 py-0.2 bg-slate-300/80 rounded font-medium text-slate-600">
                        +{comm.travelPaddingMinutes}m travel (O8)
                      </span>
                    </div>
                  ))}

                  {/* Study & Rest Blocks */}
                  {dayStudyBlocks.map((sb) => {
                    if (sb.isProtectedRest) {
                      return (
                        <div
                          key={sb.id}
                          className="p-2 rounded-lg bg-teal-50 border border-teal-200 text-teal-900 text-[11px] shadow-2xs"
                        >
                          <div className="flex items-center gap-1 font-semibold">
                            <Heart className="w-3 h-3 text-teal-600" />
                            <span>{sb.title}</span>
                          </div>
                          <div className="text-[10px] text-teal-700 mt-1">
                            {sb.startTime}–{sb.endTime} (Rest)
                          </div>
                        </div>
                      );
                    }

                    return (
                      <div
                        key={sb.id}
                        className={`p-2 rounded-lg border text-[11px] shadow-2xs relative group transition ${getCourseColor(
                          sb.courseId
                        )}`}
                      >
                        <div className="flex items-start justify-between gap-1">
                          <span className="font-semibold leading-tight line-clamp-2">{sb.title}</span>
                          <button
                            onClick={() => onDeleteBlock(sb.id)}
                            className="opacity-0 group-hover:opacity-100 text-slate-400 hover:text-rose-600 transition"
                            title="Remove block"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                        <div className="flex items-center justify-between text-[10px] opacity-80 mt-1.5">
                          <span className="flex items-center gap-1">
                            <Clock className="w-2.5 h-2.5" />
                            {sb.startTime}–{sb.endTime}
                          </span>
                          <span>{sb.durationMins}m</span>
                        </div>
                        {sb.isTrialGuess && (
                          <span className="inline-block mt-1 text-[9px] px-1 py-0.2 bg-white/70 rounded text-slate-500 font-medium">
                            First-week guess (P6)
                          </span>
                        )}
                        {sb.isStudentAuthored && (
                          <span className="inline-block mt-1 text-[9px] px-1 py-0.2 bg-emerald-100 text-emerald-800 rounded font-medium">
                            Student-authored
                          </span>
                        )}
                      </div>
                    );
                  })}

                  {dayCommitments.length === 0 && dayStudyBlocks.length === 0 && (
                    <div className="text-center py-6 text-[11px] text-slate-400 italic">
                      Open day
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

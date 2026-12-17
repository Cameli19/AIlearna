"use client";

import React, { useState } from "react";
import {
  Calendar as CalendarIcon,
  Clock,
  Lock,
  Plus,
  Trash2,
  X,
  Compass,
  Heart,
  UserCheck,
  MapPin,
  BookOpen,
  Briefcase,
  Layers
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
  onDeleteCommitment?: (id: string) => void;
}

type CalendarItemModalData = {
  type: "commitment" | "study" | "rest" | "buffer";
  title: string;
  day: DayOfWeek;
  startTime: string;
  endTime: string;
  durationMins: number;
  courseName?: string;
  category?: string;
  details?: string;
  id?: string;
};

function subtractMinutes(timeStr: string, mins: number): string {
  const [h, m] = timeStr.split(":").map(Number);
  const total = h * 60 + m - mins;
  const newTotal = Math.max(0, total);
  const nh = Math.floor(newTotal / 60);
  const nm = newTotal % 60;
  return `${String(nh).padStart(2, "0")}:${String(nm).padStart(2, "0")}`;
}

export const WeeklyCalendar: React.FC<WeeklyCalendarProps> = ({
  commitments,
  studyBlocks,
  courses,
  mode,
  onAddBlockManually,
  onDeleteBlock,
  onTriggerStudentLedReview,
  onDeleteCommitment
}) => {
  const [timeFormat, setTimeFormat] = useState<"12h" | "24h">("12h");
  const [isAddingBlock, setIsAddingBlock] = useState(false);
  const [selectedItem, setSelectedItem] = useState<CalendarItemModalData | null>(null);

  const [newTitle, setNewTitle] = useState("");
  const [newDay, setNewDay] = useState<DayOfWeek>("Mon");
  const [newStart, setNewStart] = useState("10:00");
  const [newEnd, setNewEnd] = useState("11:30");
  const [newCourseId, setNewCourseId] = useState<string>("");

  const formatTime = (time24: string) => {
    if (!time24) return "";
    if (timeFormat === "24h") return time24;
    const [hStr, mStr] = time24.split(":");
    const h = parseInt(hStr, 10);
    const m = mStr || "00";
    const period = h >= 12 ? "PM" : "AM";
    const h12 = h % 12 === 0 ? 12 : h % 12;
    return `${h12}:${m} ${period}`;
  };

  const getCourseColor = (courseId?: string) => {
    const c = courses.find((x) => x.id === courseId);
    if (!c) return "bg-slate-100 border-slate-300 text-slate-800";
    if (c.color === "indigo") return "bg-indigo-50/90 border-indigo-200 text-indigo-900";
    if (c.color === "emerald") return "bg-emerald-50/90 border-emerald-200 text-emerald-900";
    if (c.color === "amber") return "bg-amber-50/90 border-amber-200 text-amber-900";
    if (c.color === "cyan") return "bg-cyan-50/90 border-cyan-200 text-cyan-900";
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
      courseId: newCourseId || undefined,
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
      <div className="px-5 py-3.5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2 bg-slate-50/50">
        <div className="flex items-center gap-2">
          <CalendarIcon className="w-4 h-4 text-indigo-600" />
          <h2 className="text-sm font-semibold text-slate-900">Weekly Schedule Grid</h2>
          <span className="text-[11px] px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 font-medium">
            Active Week
          </span>
        </div>

        <div className="flex items-center gap-2">
          {/* Time format switch */}
          <div className="flex items-center bg-slate-100 p-0.5 rounded-lg text-[11px] font-medium text-slate-600">
            <button
              onClick={() => setTimeFormat("12h")}
              className={`px-2 py-1 rounded-md transition ${
                timeFormat === "12h" ? "bg-white text-indigo-600 font-semibold shadow-2xs" : "hover:text-slate-900"
              }`}
            >
              12h (AM/PM)
            </button>
            <button
              onClick={() => setTimeFormat("24h")}
              className={`px-2 py-1 rounded-md transition ${
                timeFormat === "24h" ? "bg-white text-indigo-600 font-semibold shadow-2xs" : "hover:text-slate-900"
              }`}
            >
              24h
            </button>
          </div>

          {mode === "student_led" && (
            <button
              onClick={onTriggerStudentLedReview}
              className="text-xs px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-medium rounded-lg shadow-sm transition flex items-center gap-1.5"
            >
              <UserCheck className="w-3.5 h-3.5" />
              Coach Review Plan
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
            <span className="text-xs font-semibold text-indigo-950">Add Study / Task Block</span>
            <button
              type="button"
              onClick={() => setIsAddingBlock(false)}
              className="text-xs text-slate-400 hover:text-slate-600"
            >
              Cancel
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-5 gap-2 text-xs">
            <input
              type="text"
              placeholder="Block Title (e.g. CS 201 Trees)"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              className="sm:col-span-2 px-3 py-1.5 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500"
              required
            />
            <select
              value={newCourseId}
              onChange={(e) => setNewCourseId(e.target.value)}
              className="px-2 py-1.5 bg-white border border-slate-200 rounded-lg text-xs"
            >
              <option value="">General / Self-study</option>
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.code || c.name}
                </option>
              ))}
            </select>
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

      {/* 7-Day Column Grid with full vertical and horizontal scroll */}
      <div className="flex-1 overflow-auto p-4 max-h-[calc(100vh-220px)]">
        <div className="grid grid-cols-7 gap-2.5 min-w-[780px] pb-8">
          {DAYS_OF_WEEK.map((day) => {
            const dayCommitments = commitments.filter((c) => c.dayOfWeek === day);
            const dayStudyBlocks = studyBlocks.filter((b) => b.dayOfWeek === day);

            // Sort all day items chronologically
            return (
              <div
                key={day}
                className="flex flex-col bg-slate-50/70 border border-slate-200/60 rounded-xl p-2.5 min-h-[500px]"
              >
                {/* Day Header */}
                <div className="text-center pb-2 border-b border-slate-200/50 mb-2.5">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-700">
                    {day}
                  </span>
                </div>

                {/* Day Items Stack */}
                <div className="space-y-2 flex-1">
                  {/* Fixed Commitments and their preceding Travel/Padding Blocks */}
                  {dayCommitments.map((comm) => {
                    const hasTravel = comm.travelPaddingMinutes && comm.travelPaddingMinutes > 0;
                    const travelStart = hasTravel ? subtractMinutes(comm.startTime, comm.travelPaddingMinutes) : null;

                    return (
                      <React.Fragment key={comm.id}>
                        {/* Separate Travel Padding Block placed BEFORE the commitment */}
                        {hasTravel && travelStart && (
                          <div
                            onClick={() =>
                              setSelectedItem({
                                type: "buffer",
                                title: `Travel & Buffer for ${comm.title}`,
                                day,
                                startTime: travelStart,
                                endTime: comm.startTime,
                                durationMins: comm.travelPaddingMinutes,
                                details: `Protected ${comm.travelPaddingMinutes}-minute buffer allocated to ensure timely arrival without rushing or stress.`
                              })
                            }
                            className="p-1.5 rounded-md bg-amber-50/90 border border-amber-200/80 text-amber-900 text-[10px] cursor-pointer hover:bg-amber-100 transition shadow-2xs"
                            title="Click to view buffer details"
                          >
                            <div className="flex items-center gap-1 font-medium">
                              <MapPin className="w-2.5 h-2.5 text-amber-600 shrink-0" />
                              <span className="truncate">Buffer: {comm.travelPaddingMinutes}m Travel</span>
                            </div>
                            <div className="text-[9px] text-amber-700/90 mt-0.5">
                              {formatTime(travelStart)} – {formatTime(comm.startTime)}
                            </div>
                          </div>
                        )}

                        {/* The Fixed Commitment block itself */}
                        <div
                          onClick={() =>
                            setSelectedItem({
                              type: "commitment",
                              id: comm.id,
                              title: comm.title,
                              day,
                              startTime: comm.startTime,
                              endTime: comm.endTime,
                              durationMins: 0,
                              category: comm.category,
                              details: `Fixed commitment (${comm.category || "General"}). Locked to preserve schedule balance and work obligations.`
                            })
                          }
                          className="p-2 rounded-lg bg-slate-200/80 border border-slate-300 text-slate-800 text-[11px] relative shadow-2xs cursor-pointer hover:bg-slate-200 transition group"
                        >
                          <div className="flex items-center justify-between gap-1">
                            <span className="font-semibold truncate">{comm.title}</span>
                            <Lock className="w-3 h-3 text-slate-500 shrink-0" />
                          </div>
                          <div className="flex items-center gap-1 text-[10px] text-slate-600 mt-1">
                            <Clock className="w-2.5 h-2.5" />
                            {formatTime(comm.startTime)} – {formatTime(comm.endTime)}
                          </div>
                        </div>
                      </React.Fragment>
                    );
                  })}

                  {/* Study & Rest Blocks */}
                  {dayStudyBlocks.map((sb) => {
                    const course = courses.find((c) => c.id === sb.courseId);

                    if (sb.isProtectedRest) {
                      return (
                        <div
                          key={sb.id}
                          onClick={() =>
                            setSelectedItem({
                              type: "rest",
                              id: sb.id,
                              title: sb.title,
                              day,
                              startTime: sb.startTime,
                              endTime: sb.endTime,
                              durationMins: sb.durationMins,
                              details: "Protected downtime. The coach shields this time against study spillover to preserve your mental well-being."
                            })
                          }
                          className="p-2 rounded-lg bg-teal-50 border border-teal-200 text-teal-900 text-[11px] shadow-2xs cursor-pointer hover:bg-teal-100/70 transition"
                        >
                          <div className="flex items-center gap-1 font-semibold">
                            <Heart className="w-3 h-3 text-teal-600" />
                            <span>{sb.title}</span>
                          </div>
                          <div className="text-[10px] text-teal-700 mt-1">
                            {formatTime(sb.startTime)} – {formatTime(sb.endTime)} (Rest)
                          </div>
                        </div>
                      );
                    }

                    return (
                      <div
                        key={sb.id}
                        onClick={() =>
                          setSelectedItem({
                            type: "study",
                            id: sb.id,
                            title: sb.title,
                            day,
                            startTime: sb.startTime,
                            endTime: sb.endTime,
                            durationMins: sb.durationMins,
                            courseName: course ? `${course.code || ""} ${course.name}` : undefined,
                            details: sb.isTrialGuess
                              ? "First-week trial guess calibrated by course pace."
                              : sb.isStudentAuthored
                              ? "Student-authored study session."
                              : "Scheduled study milestone."
                          })
                        }
                        className={`p-2 rounded-lg border text-[11px] shadow-2xs relative group cursor-pointer hover:brightness-95 transition ${getCourseColor(
                          sb.courseId
                        )}`}
                      >
                        <div className="flex items-start justify-between gap-1">
                          <span className="font-semibold leading-tight line-clamp-2">{sb.title}</span>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onDeleteBlock(sb.id);
                            }}
                            className="opacity-0 group-hover:opacity-100 text-slate-400 hover:text-rose-600 transition p-0.5"
                            title="Remove block"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                        <div className="flex items-center justify-between text-[10px] opacity-85 mt-1.5">
                          <span className="flex items-center gap-1">
                            <Clock className="w-2.5 h-2.5" />
                            {formatTime(sb.startTime)} – {formatTime(sb.endTime)}
                          </span>
                          <span>{sb.durationMins}m</span>
                        </div>
                      </div>
                    );
                  })}

                  {dayCommitments.length === 0 && dayStudyBlocks.length === 0 && (
                    <div className="text-center py-10 text-[11px] text-slate-400 italic">
                      Open day
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Calendar Block Detail Modal */}
      {selectedItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl shadow-xl border border-slate-200 w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <div className="flex items-center gap-2">
                {selectedItem.type === "commitment" && <Briefcase className="w-4 h-4 text-slate-700" />}
                {selectedItem.type === "study" && <BookOpen className="w-4 h-4 text-indigo-600" />}
                {selectedItem.type === "rest" && <Heart className="w-4 h-4 text-teal-600" />}
                {selectedItem.type === "buffer" && <MapPin className="w-4 h-4 text-amber-600" />}
                <span className="text-xs font-semibold capitalize text-slate-700">
                  {selectedItem.type} Block Details
                </span>
              </div>
              <button
                onClick={() => setSelectedItem(null)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4 text-xs text-slate-700">
              <div>
                <h3 className="text-sm font-bold text-slate-900">{selectedItem.title}</h3>
                {selectedItem.courseName && (
                  <p className="text-indigo-600 font-medium mt-0.5">{selectedItem.courseName}</p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3 p-3 bg-slate-50 rounded-xl border border-slate-200/60">
                <div>
                  <span className="text-[10px] text-slate-500 uppercase font-bold">Day & Time</span>
                  <p className="font-semibold text-slate-900 mt-0.5">
                    {selectedItem.day}, {formatTime(selectedItem.startTime)} – {formatTime(selectedItem.endTime)}
                  </p>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 uppercase font-bold">Duration</span>
                  <p className="font-semibold text-slate-900 mt-0.5">
                    {selectedItem.durationMins > 0 ? `${selectedItem.durationMins} mins` : "Scheduled Slot"}
                  </p>
                </div>
              </div>

              {selectedItem.details && (
                <div>
                  <span className="text-[10px] text-slate-500 uppercase font-bold">Coach Context</span>
                  <p className="text-slate-600 mt-1 leading-relaxed bg-indigo-50/40 p-2.5 rounded-lg border border-indigo-100/60">
                    {selectedItem.details}
                  </p>
                </div>
              )}

              <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                {selectedItem.type === "study" && selectedItem.id && (
                  <button
                    onClick={() => {
                      onDeleteBlock(selectedItem.id!);
                      setSelectedItem(null);
                    }}
                    className="text-xs px-3 py-1.5 text-rose-600 hover:bg-rose-50 rounded-lg font-medium transition flex items-center gap-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Delete Block
                  </button>
                )}
                {selectedItem.type === "commitment" && selectedItem.id && onDeleteCommitment && (
                  <button
                    onClick={() => {
                      onDeleteCommitment(selectedItem.id!);
                      setSelectedItem(null);
                    }}
                    className="text-xs px-3 py-1.5 text-rose-600 hover:bg-rose-50 rounded-lg font-medium transition flex items-center gap-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Remove Commitment
                  </button>
                )}
                <button
                  onClick={() => setSelectedItem(null)}
                  className="ml-auto text-xs px-4 py-1.5 bg-slate-900 text-white rounded-lg font-medium hover:bg-slate-800 transition"
                >
                  Done
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

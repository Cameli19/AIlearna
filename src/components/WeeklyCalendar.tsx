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
  Layers,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  CalendarDays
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
  onSyncGoogleCalendar?: () => void;
  isSyncingGoogle?: boolean;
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
  monthDate?: string;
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
  onDeleteCommitment,
  onSyncGoogleCalendar,
  isSyncingGoogle = false
}) => {
  const [viewMode, setViewMode] = useState<"week" | "month">("week");
  const [currentMonthIndex, setCurrentMonthIndex] = useState(0); // 0 = current month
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
    if (!c) return "bg-slate-100 dark:bg-slate-800 border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200";
    if (c.color === "indigo") return "bg-indigo-50/90 dark:bg-indigo-950/70 border-indigo-200 dark:border-indigo-800 text-indigo-900 dark:text-indigo-200";
    if (c.color === "emerald") return "bg-emerald-50/90 dark:bg-emerald-950/70 border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200";
    if (c.color === "amber") return "bg-amber-50/90 dark:bg-amber-950/70 border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-200";
    if (c.color === "cyan") return "bg-cyan-50/90 dark:bg-cyan-950/70 border-cyan-200 dark:border-cyan-800 text-cyan-900 dark:text-cyan-200";
    return "bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200";
  };

  const handleCreateBlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    const [sh, sm] = newStart.split(":").map(Number);
    const [eh, em] = newEnd.split(":").map(Number);
    const durationMins = Math.max(15, (eh * 60 + em) - (sh * 60 + sm));

    const block: StudyBlock = {
      id: `manual-sb-${Date.now()}`,
      title: newTitle.trim(),
      dayOfWeek: newDay,
      startTime: newStart,
      endTime: newEnd,
      durationMins,
      courseId: newCourseId || undefined,
      isStudentAuthored: true
    };

    onAddBlockManually(block);
    setIsAddingBlock(false);
    setNewTitle("");
  };

  // Month Calculation
  const today = new Date();
  const displayDate = new Date(today.getFullYear(), today.getMonth() + currentMonthIndex, 1);
  const monthName = displayDate.toLocaleString("default", { month: "long", year: "numeric" });
  const daysInMonth = new Date(displayDate.getFullYear(), displayDate.getMonth() + 1, 0).getDate();
  const firstDayOfMonth = new Date(displayDate.getFullYear(), displayDate.getMonth(), 1).getDay(); // 0 is Sunday
  // Normalize starting day to Monday (0 = Mon, 6 = Sun)
  const startingCol = (firstDayOfMonth + 6) % 7;

  return (
    <div className="bg-[var(--bg-surface)] rounded-3xl border border-[var(--border-subtle)] shadow-xs flex flex-col h-full overflow-hidden text-[var(--text-main)]">
      {/* Header */}
      <div className="px-5 py-3 border-b border-[var(--border-subtle)] flex items-center justify-between bg-[var(--bg-subtle)]/70">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-2xl bg-gradient-to-tr from-[#D96B43] to-[#E0A238] flex items-center justify-center text-white text-xs font-bold shadow-xs">
            <CalendarDays className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xs font-bold">
                {viewMode === "week" ? "Weekly Schedule" : `Monthly Calendar (${monthName})`}
              </h2>
              {viewMode === "month" && (
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-700 font-bold border border-indigo-200">
                  Monthly Booking
                </span>
              )}
            </div>
            <p className="text-[10px] text-[var(--text-subtle)]">
              {viewMode === "week"
                ? "Anchors locked • Study blocks capped at 90m"
                : "Advance monthly commitments & study sessions"}
            </p>
          </div>
        </div>

        {/* Action Controls & Views */}
        <div className="flex items-center gap-2">
          {/* Week vs Month Switcher */}
          <div className="flex bg-[var(--border-subtle)] p-0.5 rounded-xl text-[11px] font-bold">
            <button
              onClick={() => setViewMode("week")}
              className={`px-2.5 py-1 rounded-lg transition ${
                viewMode === "week"
                  ? "bg-[var(--bg-surface)] text-[var(--text-main)] shadow-2xs"
                  : "text-[var(--text-muted)] hover:text-[var(--text-main)]"
              }`}
            >
              Week View
            </button>
            <button
              onClick={() => setViewMode("month")}
              className={`px-2.5 py-1 rounded-lg transition ${
                viewMode === "month"
                  ? "bg-[var(--bg-surface)] text-[var(--text-main)] shadow-2xs"
                  : "text-[var(--text-muted)] hover:text-[var(--text-main)]"
              }`}
            >
              Month View
            </button>
          </div>

          {/* Month Navigation if in Month Mode */}
          {viewMode === "month" && (
            <div className="flex items-center gap-1 bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-xl p-0.5">
              <button
                onClick={() => setCurrentMonthIndex((prev) => prev - 1)}
                className="p-1 text-[var(--text-muted)] hover:text-[var(--text-main)] rounded-lg"
                title="Previous Month"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <span className="text-[11px] px-1 font-semibold">{monthName.split(" ")[0]}</span>
              <button
                onClick={() => setCurrentMonthIndex((prev) => prev + 1)}
                className="p-1 text-[var(--text-muted)] hover:text-[var(--text-main)] rounded-lg"
                title="Next Month"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* Google Calendar Sync Button */}
          {onSyncGoogleCalendar && (
            <button
              onClick={onSyncGoogleCalendar}
              disabled={isSyncingGoogle}
              className="text-[11px] px-2.5 py-1 bg-white dark:bg-slate-800 border border-[var(--border-subtle)] hover:bg-[var(--bg-subtle)] text-[var(--text-main)] rounded-xl font-semibold shadow-2xs transition flex items-center gap-1.5"
              title="Pull commitments and lectures from Google Calendar"
            >
              <RefreshCw className={`w-3 h-3 text-[#D96B43] ${isSyncingGoogle ? "animate-spin" : ""}`} />
              <span className="hidden sm:inline">Sync Google Calendar</span>
            </button>
          )}

          {/* Time Format Switcher (12h vs 24h) */}
          <div className="flex items-center bg-[var(--border-subtle)] rounded-xl p-0.5 text-[10px] font-bold">
            <button
              onClick={() => setTimeFormat("12h")}
              className={`px-2 py-0.5 rounded-lg transition ${
                timeFormat === "12h"
                  ? "bg-[var(--bg-surface)] text-[var(--text-main)] shadow-2xs"
                  : "text-[var(--text-muted)]"
              }`}
            >
              12h
            </button>
            <button
              onClick={() => setTimeFormat("24h")}
              className={`px-2 py-0.5 rounded-lg transition ${
                timeFormat === "24h"
                  ? "bg-[var(--bg-surface)] text-[var(--text-main)] shadow-2xs"
                  : "text-[var(--text-muted)]"
              }`}
            >
              24h
            </button>
          </div>

          {/* Student-led Audit Button */}
          {mode === "student_led" && (
            <button
              onClick={onTriggerStudentLedReview}
              className="text-[11px] px-2.5 py-1 bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 hover:bg-emerald-100 rounded-xl font-bold transition flex items-center gap-1"
            >
              <Compass className="w-3 h-3" />
              <span>Audit Plan</span>
            </button>
          )}

          {/* Add Study Block Button */}
          <button
            onClick={() => setIsAddingBlock(!isAddingBlock)}
            className="text-[11px] px-2.5 py-1 bg-[#D96B43] hover:bg-[#C85A32] text-white rounded-xl font-bold shadow-xs transition flex items-center gap-1"
          >
            <Plus className="w-3 h-3" />
            <span>Add Block</span>
          </button>
        </div>
      </div>

      {/* Manual Add Study Block Modal / Sub-bar */}
      {isAddingBlock && (
        <form
          onSubmit={handleCreateBlock}
          className="p-3 bg-[var(--bg-subtle)] border-b border-[var(--border-subtle)] flex flex-wrap items-center gap-2 text-xs animate-in slide-in-from-top duration-200"
        >
          <input
            type="text"
            required
            placeholder="Study session title..."
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            className="flex-1 min-w-[160px] px-3 py-1.5 bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-xl text-xs"
          />
          <select
            value={newDay}
            onChange={(e) => setNewDay(e.target.value as DayOfWeek)}
            className="px-2.5 py-1.5 bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-xl text-xs"
          >
            {DAYS_OF_WEEK.map((d) => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>
          <div className="flex items-center gap-1">
            <input
              type="time"
              value={newStart}
              onChange={(e) => setNewStart(e.target.value)}
              className="px-2 py-1 bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-lg text-xs"
            />
            <span>–</span>
            <input
              type="time"
              value={newEnd}
              onChange={(e) => setNewEnd(e.target.value)}
              className="px-2 py-1 bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-lg text-xs"
            />
          </div>
          <select
            value={newCourseId}
            onChange={(e) => setNewCourseId(e.target.value)}
            className="px-2.5 py-1.5 bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-xl text-xs"
          >
            <option value="">No Course (Independent)</option>
            {courses.map((c) => (
              <option key={c.id} value={c.id}>{c.code}</option>
            ))}
          </select>
          <button
            type="submit"
            className="px-3.5 py-1.5 bg-[#D96B43] hover:bg-[#C85A32] text-white font-bold rounded-xl text-xs transition"
          >
            Save
          </button>
          <button
            type="button"
            onClick={() => setIsAddingBlock(false)}
            className="px-2.5 py-1.5 text-[var(--text-muted)] hover:text-[var(--text-main)] text-xs"
          >
            Cancel
          </button>
        </form>
      )}

      {/* Main Calendar View Area: Weekly vs Monthly */}
      {viewMode === "week" ? (
        <div className="flex-1 overflow-y-auto p-3">
          <div className="grid grid-cols-7 gap-2 min-w-[700px]">
            {DAYS_OF_WEEK.map((day) => {
              const dayCommitments = commitments.filter((c) => c.dayOfWeek === day);
              const dayStudyBlocks = studyBlocks.filter((b) => b.dayOfWeek === day);
              const isSunday = day === "Sun";

              return (
                <div
                  key={day}
                  className={`flex flex-col rounded-2xl border p-2 min-h-[460px] transition ${
                    isSunday
                      ? "bg-teal-50/30 dark:bg-teal-950/20 border-teal-200/60 dark:border-teal-900/40"
                      : "bg-[var(--bg-surface)] border-[var(--border-subtle)]"
                  }`}
                >
                  <div className="flex items-center justify-between pb-2 mb-2 border-b border-[var(--border-subtle)]">
                    <span className="font-bold text-xs">{day}</span>
                    <span className="text-[10px] text-[var(--text-subtle)]">
                      {dayCommitments.length + dayStudyBlocks.length} items
                    </span>
                  </div>

                  <div className="flex-1 space-y-2 overflow-y-auto">
                    {/* Fixed Commitments */}
                    {dayCommitments.map((comm) => (
                      <div key={comm.id} className="space-y-1">
                        {comm.travelPaddingMinutes > 0 && (
                          <div
                            onClick={() =>
                              setSelectedItem({
                                type: "buffer",
                                title: `Travel Padding (${comm.title})`,
                                day: comm.dayOfWeek,
                                startTime: subtractMinutes(comm.startTime, comm.travelPaddingMinutes),
                                endTime: comm.startTime,
                                durationMins: comm.travelPaddingMinutes,
                                details: "Guaranteed travel padding to prevent rushed campus transitions."
                              })
                            }
                            className="p-1 rounded-lg border border-dashed border-amber-300 dark:border-amber-700 bg-amber-50/60 dark:bg-amber-950/40 text-[10px] text-amber-800 dark:text-amber-300 cursor-pointer flex items-center justify-between"
                          >
                            <span className="flex items-center gap-1 font-semibold">
                              <MapPin className="w-2.5 h-2.5" />
                              {comm.travelPaddingMinutes}m buffer
                            </span>
                            <span>{formatTime(subtractMinutes(comm.startTime, comm.travelPaddingMinutes))}</span>
                          </div>
                        )}

                        <div
                          onClick={() =>
                            setSelectedItem({
                              type: "commitment",
                              title: comm.title,
                              day: comm.dayOfWeek,
                              startTime: comm.startTime,
                              endTime: comm.endTime,
                              durationMins: 0,
                              category: comm.category,
                              id: comm.id,
                              details: comm.isGoogleCalendarEvent
                                ? "Synced from Google Calendar. Immutable anchor."
                                : "Locked life constraint."
                            })
                          }
                          className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[11px] cursor-pointer hover:shadow-2xs transition"
                        >
                          <div className="flex items-center justify-between gap-1">
                            <span className="font-bold truncate">{comm.title}</span>
                            <Lock className="w-3 h-3 text-slate-400 shrink-0" />
                          </div>
                          <div className="text-[10px] text-[var(--text-subtle)] mt-1 flex items-center justify-between">
                            <span>{formatTime(comm.startTime)}–{formatTime(comm.endTime)}</span>
                            <span className="uppercase text-[9px] px-1 rounded bg-slate-200 dark:bg-slate-700 font-bold">
                              {comm.isGoogleCalendarEvent ? "Google" : comm.category}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}

                    {/* Study Blocks */}
                    {dayStudyBlocks.map((sb) => {
                      const colorClass = getCourseColor(sb.courseId);
                      return (
                        <div
                          key={sb.id}
                          onClick={() =>
                            setSelectedItem({
                              type: sb.isProtectedRest ? "rest" : "study",
                              title: sb.title,
                              day: sb.dayOfWeek,
                              startTime: sb.startTime,
                              endTime: sb.endTime,
                              durationMins: sb.durationMins,
                              courseName: courses.find((c) => c.id === sb.courseId)?.name,
                              id: sb.id,
                              details: sb.isProtectedRest
                                ? "Guaranteed restorative time. No cognitive study tasks scheduled."
                                : `Focused session capped under 90 minutes.`
                            })
                          }
                          className={`p-2 rounded-xl border text-[11px] cursor-pointer hover:shadow-2xs transition ${colorClass}`}
                        >
                          <div className="flex items-center justify-between gap-1">
                            <span className="font-bold truncate">{sb.title}</span>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                onDeleteBlock(sb.id);
                              }}
                              className="text-rose-500 hover:text-rose-700 p-0.5 rounded"
                              title="Delete block"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                          <div className="flex items-center justify-between text-[10px] opacity-80 mt-1">
                            <span>{formatTime(sb.startTime)}–{formatTime(sb.endTime)}</span>
                            <span>{sb.durationMins}m</span>
                          </div>
                        </div>
                      );
                    })}

                    {dayCommitments.length === 0 && dayStudyBlocks.length === 0 && (
                      <div className="text-center py-12 text-[11px] text-[var(--text-subtle)] italic">
                        Open day
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        /* Monthly Calendar Grid */
        <div className="flex-1 overflow-y-auto p-4 flex flex-col">
          {/* Day of Week Header */}
          <div className="grid grid-cols-7 gap-2 pb-2 border-b border-[var(--border-subtle)] text-center text-xs font-bold text-[var(--text-muted)]">
            {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => (
              <div key={d}>{d}</div>
            ))}
          </div>

          {/* Month Days Grid */}
          <div className="grid grid-cols-7 gap-2 pt-2 flex-1 auto-rows-fr">
            {/* Blank padding cells before month starts */}
            {Array.from({ length: startingCol }).map((_, i) => (
              <div key={`empty-${i}`} className="min-h-[85px] rounded-2xl bg-[var(--bg-subtle)]/30 border border-transparent" />
            ))}

            {/* Days of current month */}
            {Array.from({ length: daysInMonth }).map((_, idx) => {
              const dayNum = idx + 1;
              const cellDate = new Date(displayDate.getFullYear(), displayDate.getMonth(), dayNum);
              const dayOfWeek = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][cellDate.getDay()] as DayOfWeek;

              // Match recurring weekly commitments or date-specific items
              const dayCommitments = commitments.filter((c) => c.dayOfWeek === dayOfWeek);
              const dayStudyBlocks = studyBlocks.filter((b) => b.dayOfWeek === dayOfWeek);
              const isToday = today.getDate() === dayNum && today.getMonth() === displayDate.getMonth() && today.getFullYear() === displayDate.getFullYear();

              return (
                <div
                  key={`day-${dayNum}`}
                  className={`min-h-[95px] p-2 rounded-2xl border flex flex-col justify-between transition ${
                    isToday
                      ? "bg-[#D96B43]/10 border-[#D96B43]/60 dark:border-[#D96B43]/70 font-semibold"
                      : "bg-[var(--bg-surface)] border-[var(--border-subtle)] hover:border-[#D96B43]/40"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className={`text-xs ${isToday ? "text-[#D96B43] font-bold" : "text-[var(--text-main)]"}`}>
                      {dayNum}
                    </span>
                    {(dayCommitments.length > 0 || dayStudyBlocks.length > 0) && (
                      <span className="text-[9px] px-1 rounded-full bg-[var(--bg-subtle)] text-[var(--text-subtle)] font-medium">
                        {dayCommitments.length + dayStudyBlocks.length}
                      </span>
                    )}
                  </div>

                  <div className="space-y-1 my-1 overflow-y-auto max-h-[60px]">
                    {dayCommitments.slice(0, 2).map((c) => (
                      <div
                        key={c.id}
                        onClick={() =>
                          setSelectedItem({
                            type: "commitment",
                            title: c.title,
                            day: c.dayOfWeek,
                            startTime: c.startTime,
                            endTime: c.endTime,
                            durationMins: 0,
                            category: c.category,
                            id: c.id
                          })
                        }
                        className="text-[9px] p-1 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 truncate cursor-pointer"
                        title={c.title}
                      >
                        • {c.title}
                      </div>
                    ))}

                    {dayStudyBlocks.slice(0, 2).map((b) => (
                      <div
                        key={b.id}
                        onClick={() =>
                          setSelectedItem({
                            type: b.isProtectedRest ? "rest" : "study",
                            title: b.title,
                            day: b.dayOfWeek,
                            startTime: b.startTime,
                            endTime: b.endTime,
                            durationMins: b.durationMins,
                            id: b.id
                          })
                        }
                        className="text-[9px] p-1 rounded-md bg-amber-50 dark:bg-amber-950/50 text-amber-900 dark:text-amber-200 truncate cursor-pointer border border-amber-200/50 dark:border-amber-900/50"
                        title={b.title}
                      >
                        📖 {b.title}
                      </div>
                    ))}
                  </div>

                  <button
                    onClick={() => {
                      setNewDay(dayOfWeek);
                      setIsAddingBlock(true);
                    }}
                    className="text-[9px] text-[var(--text-subtle)] hover:text-[#D96B43] flex items-center justify-center gap-0.5 pt-0.5 border-t border-[var(--border-subtle)]/60 font-semibold"
                  >
                    <Plus className="w-2.5 h-2.5" /> Book
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Calendar Block Detail Modal */}
      {selectedItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
          <div className="bg-[var(--bg-surface)] text-[var(--text-main)] rounded-3xl shadow-xl border border-[var(--border-subtle)] w-full max-w-md overflow-hidden">
            <div className="px-5 py-3.5 border-b border-[var(--border-subtle)] flex items-center justify-between bg-[var(--bg-subtle)]">
              <div className="flex items-center gap-2">
                {selectedItem.type === "commitment" && <Briefcase className="w-4 h-4 text-[#D96B43]" />}
                {selectedItem.type === "study" && <BookOpen className="w-4 h-4 text-indigo-600" />}
                {selectedItem.type === "rest" && <Heart className="w-4 h-4 text-teal-600" />}
                {selectedItem.type === "buffer" && <MapPin className="w-4 h-4 text-amber-600" />}
                <span className="text-xs font-bold capitalize">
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

            <div className="p-5 space-y-4 text-xs">
              <div>
                <h3 className="text-sm font-bold text-[var(--text-main)]">{selectedItem.title}</h3>
                {selectedItem.courseName && (
                  <p className="text-indigo-600 dark:text-indigo-400 font-medium mt-0.5">{selectedItem.courseName}</p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3 p-3 bg-[var(--bg-subtle)] rounded-xl border border-[var(--border-subtle)]">
                <div>
                  <span className="text-[10px] text-[var(--text-subtle)] uppercase font-bold">Day & Time</span>
                  <p className="font-semibold mt-0.5">
                    {selectedItem.day}, {formatTime(selectedItem.startTime)} – {formatTime(selectedItem.endTime)}
                  </p>
                </div>
                <div>
                  <span className="text-[10px] text-[var(--text-subtle)] uppercase font-bold">Duration</span>
                  <p className="font-semibold mt-0.5">
                    {selectedItem.durationMins > 0 ? `${selectedItem.durationMins} mins` : "Scheduled Slot"}
                  </p>
                </div>
              </div>

              {selectedItem.details && (
                <div>
                  <span className="text-[10px] text-[var(--text-subtle)] uppercase font-bold">Coach Context</span>
                  <p className="mt-1 leading-relaxed bg-[var(--bg-subtle)] p-2.5 rounded-lg border border-[var(--border-subtle)]">
                    {selectedItem.details}
                  </p>
                </div>
              )}

              <div className="flex items-center justify-between pt-2 border-t border-[var(--border-subtle)]">
                {selectedItem.type === "study" && selectedItem.id && (
                  <button
                    onClick={() => {
                      onDeleteBlock(selectedItem.id!);
                      setSelectedItem(null);
                    }}
                    className="text-xs px-3 py-1.5 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/50 rounded-lg font-bold transition flex items-center gap-1"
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
                    className="text-xs px-3 py-1.5 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/50 rounded-lg font-bold transition flex items-center gap-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Remove Commitment
                  </button>
                )}
                <button
                  onClick={() => setSelectedItem(null)}
                  className="ml-auto text-xs px-4 py-1.5 bg-[#D96B43] text-white rounded-xl font-bold hover:bg-[#C85A32] transition"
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

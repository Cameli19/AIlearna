"use client";

import React, { useState } from "react";
import {
  Send,
  Sparkles,
  HelpCircle,
  CheckCircle2,
  Compass,
  ArrowRight,
  Shield,
  Clock,
  RotateCcw,
  Brain,
  ChevronDown,
  ChevronUp,
  CalendarCheck,
  ListPlus,
  Check,
  X,
  Columns,
  Calendar,
  Layers,
  Sparkle,
  Trash2,
  CalendarDays
} from "lucide-react";
import { CoachMessage, CoachMode, StudentProfile, AgenticActionPayload } from "@/types/domain";

interface CoachChatProps {
  messages: CoachMessage[];
  profile: StudentProfile;
  mode: CoachMode;
  isLoading?: boolean;
  onSendMessage: (text: string) => void;
  onTriggerWeeklyPlan: () => void;
  onFastForwardWeek: () => void;
  onOpenSyllabusModal: () => void;
  onSwitchMode: (newMode: CoachMode) => void;
  // Multi-pane split controls
  activeSidePane?: "none" | "schedule" | "tasks" | "both";
  onToggleSidePane?: (pane: "none" | "schedule" | "tasks" | "both") => void;
  // Human-in-the-loop action confirmations (NO silent mutations)
  onApproveAgenticAction?: (msgId: string, action: AgenticActionPayload) => void;
  onDismissAgenticAction?: (msgId: string) => void;
}

export const CoachChat: React.FC<CoachChatProps> = ({
  messages,
  profile,
  mode,
  isLoading = false,
  onSendMessage,
  onTriggerWeeklyPlan,
  onFastForwardWeek,
  onOpenSyllabusModal,
  onSwitchMode,
  activeSidePane = "none",
  onToggleSidePane,
  onApproveAgenticAction,
  onDismissAgenticAction
}) => {
  const [inputText, setInputText] = useState("");
  const [expandedWhyId, setExpandedWhyId] = useState<string | null>(null);
  const [collapsedReasoningIds, setCollapsedReasoningIds] = useState<Record<string, boolean>>({});

  const toggleReasoning = (msgId: string) => {
    setCollapsedReasoningIds((prev) => ({
      ...prev,
      [msgId]: !prev[msgId]
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || isLoading) return;
    onSendMessage(inputText.trim());
    setInputText("");
  };

  return (
    <div className="bg-[var(--bg-surface)] text-[var(--text-main)] rounded-3xl border border-[var(--border-subtle)] shadow-sm flex flex-col h-full overflow-hidden">
      {/* Eye-Catching Coach Header */}
      <div className="px-5 py-3.5 border-b border-[var(--border-subtle)] flex items-center justify-between bg-gradient-to-r from-[var(--bg-subtle)] via-[var(--bg-surface)] to-[var(--bg-subtle)]">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#D96B43] via-[#E0A238] to-[#C85A32] flex items-center justify-center text-white text-base font-bold shadow-md shadow-[#D96B43]/20">
              ✨
            </div>
            <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-500 rounded-full border-2 border-white ring-1 ring-emerald-300" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-bold tracking-tight">AIlearna AI Coach</h2>
              <span
                className={`text-[10px] px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wider ${
                  mode === "collaborative"
                    ? "bg-[#FBECE6] text-[#9C3815] border border-[#F2DEBF] dark:bg-orange-950 dark:text-orange-300 dark:border-orange-800"
                    : "bg-[#E6F0F0] text-[#235454] border border-[#D5EAE5] dark:bg-teal-950 dark:text-teal-300 dark:border-teal-800"
                }`}
              >
                {mode === "collaborative" ? "Collaborative" : "Student-Led"}
              </span>
            </div>
            <p className="text-[11px] text-[var(--text-subtle)]">
              {mode === "collaborative"
                ? "Active Partner • Proposes schedules, breakdowns & weekly sessions"
                : "Auditing Partner • You author, AI inspects for burnout & session caps"}
            </p>
          </div>
        </div>

        {/* Multi-Pane Split Controls & Mode Switch */}
        <div className="flex items-center gap-1.5">
          {/* Split View Toggles: Calendar, Tasks, or BOTH */}
          {onToggleSidePane && (
            <div className="hidden sm:flex items-center gap-1 bg-[var(--bg-subtle)] p-1 rounded-xl border border-[var(--border-subtle)] text-[10px]">
              <button
                onClick={() => onToggleSidePane(activeSidePane === "schedule" ? "none" : "schedule")}
                className={`px-2 py-1 rounded-lg font-bold flex items-center gap-1 transition ${
                  activeSidePane === "schedule"
                    ? "bg-[var(--bg-surface)] text-[#B84318] shadow-2xs border border-[var(--border-subtle)]"
                    : "text-[var(--text-muted)] hover:text-[var(--text-main)]"
                }`}
                title="Open Schedule alongside Coach"
              >
                <Calendar className="w-3 h-3" />
                <span>Schedule</span>
              </button>
              <button
                onClick={() => onToggleSidePane(activeSidePane === "tasks" ? "none" : "tasks")}
                className={`px-2 py-1 rounded-lg font-bold flex items-center gap-1 transition ${
                  activeSidePane === "tasks"
                    ? "bg-[var(--bg-surface)] text-[#235454] shadow-2xs border border-[var(--border-subtle)]"
                    : "text-[var(--text-muted)] hover:text-[var(--text-main)]"
                }`}
                title="Open Tasks alongside Coach"
              >
                <Layers className="w-3 h-3" />
                <span>Tasks</span>
              </button>
              <button
                onClick={() => onToggleSidePane(activeSidePane === "both" ? "none" : "both")}
                className={`px-2 py-1 rounded-lg font-bold flex items-center gap-1 transition ${
                  activeSidePane === "both"
                    ? "bg-[#D96B43] text-white shadow-2xs"
                    : "text-[var(--text-muted)] hover:text-[var(--text-main)]"
                }`}
                title="Open 3-way view: AIlearna + Calendar + Tasks in one screen"
              >
                <Columns className="w-3 h-3" />
                <span>Both (3-Way)</span>
              </button>
            </div>
          )}

          {/* Mode Switcher Shortcut */}
          <button
            onClick={() => onSwitchMode(mode === "collaborative" ? "student_led" : "collaborative")}
            className="text-[11px] px-2.5 py-1.5 bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:bg-[var(--bg-subtle)] text-[var(--text-main)] rounded-xl font-bold shadow-2xs transition"
          >
            {mode === "collaborative" ? "Switch to Student-Led" : "Switch to Collaborative"}
          </button>
        </div>
      </div>

      {/* Mode-Specific Coaching Ribbon */}
      <div className="px-4 py-2 bg-[var(--bg-subtle)]/70 border-b border-[var(--border-subtle)] flex items-center justify-between text-xs overflow-x-auto gap-2">
        <div className="flex items-center gap-2">
          <button
            onClick={onOpenSyllabusModal}
            className="text-[11px] px-2.5 py-1 bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:bg-[var(--bg-subtle)] rounded-xl font-semibold transition shrink-0 flex items-center gap-1 shadow-2xs"
          >
            📄 Import Syllabus
          </button>
          <button
            onClick={onTriggerWeeklyPlan}
            className="text-[11px] px-2.5 py-1 bg-[#D96B43] hover:bg-[#C85A32] text-white rounded-xl font-bold shadow-xs transition shrink-0 flex items-center gap-1"
          >
            <Sparkles className="w-3 h-3" />
            Draft Weekly Plan
          </button>
          <button
            onClick={onFastForwardWeek}
            className="text-[11px] px-2.5 py-1 bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-muted)] hover:bg-[var(--bg-subtle)] rounded-xl font-semibold transition shrink-0 flex items-center gap-1 shadow-2xs"
            title="Adjust schedule around changes"
          >
            <RotateCcw className="w-3 h-3 text-[#D96B43]" />
            Adjust Schedule
          </button>
        </div>

        {/* Clear Schedule Prompt Trigger for Real-Time Approval */}
        <button
          onClick={() => onSendMessage("Clear my schedule")}
          className="text-[10px] px-2.5 py-1 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-xl font-bold transition flex items-center gap-1"
          title="Clear schedule with approval card"
        >
          <Trash2 className="w-3 h-3" />
          <span>Clear Schedule</span>
        </button>
      </div>

      {/* Message Stream with Increased Font Size for Readability */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg) => {
          const isCoach = msg.sender === "coach";
          const isSystem = msg.sender === "system";
          const isReasoningCollapsed = collapsedReasoningIds[msg.id] ?? false;

          if (isSystem) {
            return (
              <div key={msg.id} className="text-center py-1">
                <span className="text-xs px-3.5 py-1.5 bg-[var(--bg-subtle)] text-[var(--text-muted)] rounded-full font-medium border border-[var(--border-subtle)]">
                  {msg.text}
                </span>
              </div>
            );
          }

          return (
            <div
              key={msg.id}
              className={`flex flex-col ${isCoach ? "items-start" : "items-end"} space-y-1.5`}
            >
              {/* Increased font size to text-sm (14px) and line-height for effortless readability */}
              <div
                className={`max-w-[90%] rounded-2xl px-4 py-3.5 text-sm leading-relaxed shadow-2xs ${
                  isCoach
                    ? "bg-[var(--bg-subtle)] text-[var(--text-main)] rounded-tl-xs border border-[var(--border-subtle)]"
                    : "bg-[#D96B43] text-white rounded-tr-xs font-medium"
                }`}
              >
                {/* Visible Reasoning Box */}
                {isCoach && msg.reasoning && (
                  <div className="mb-3 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-3 text-xs shadow-2xs">
                    <button
                      onClick={() => toggleReasoning(msg.id)}
                      className="w-full flex items-center justify-between font-bold text-[#B84318] text-xs hover:opacity-80 transition"
                    >
                      <span className="flex items-center gap-1.5">
                        <Brain className="w-4 h-4 text-[#B84318]" />
                        <span>AIlearna&apos;s Strategic Reasoning</span>
                      </span>
                      {isReasoningCollapsed ? (
                        <ChevronDown className="w-4 h-4 text-slate-400" />
                      ) : (
                        <ChevronUp className="w-4 h-4 text-slate-400" />
                      )}
                    </button>
                    {!isReasoningCollapsed && (
                      <p className="mt-2 text-[var(--text-muted)] leading-relaxed font-normal pl-3 border-l-2 border-[#E0A238]">
                        {msg.reasoning}
                      </p>
                    )}
                  </div>
                )}

                <p className="whitespace-pre-line text-sm">{msg.text}</p>

                {/* Human-in-the-Loop Action Approval Card: MANDATORY FOR ALL SCHEDULE MUTATIONS */}
                {isCoach && msg.agenticAction && (
                  <div className="mt-3.5 p-3.5 rounded-2xl bg-[var(--bg-surface)] border-2 border-[#D96B43]/30 shadow-xs space-y-2.5">
                    <div className="flex items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-2.5">
                      <div className="flex items-center gap-2.5">
                        {msg.agenticAction.type === "clear_schedule" ? (
                          <div className="w-7 h-7 rounded-xl bg-rose-100 dark:bg-rose-950/70 flex items-center justify-center text-rose-600">
                            <Trash2 className="w-4 h-4" />
                          </div>
                        ) : msg.agenticAction.type === "add_study_block" ? (
                          <div className="w-7 h-7 rounded-xl bg-emerald-100 dark:bg-emerald-950/70 flex items-center justify-center text-emerald-700 dark:text-emerald-300">
                            <CalendarCheck className="w-4 h-4" />
                          </div>
                        ) : (
                          <div className="w-7 h-7 rounded-xl bg-indigo-100 dark:bg-indigo-950/70 flex items-center justify-center text-indigo-700 dark:text-indigo-300">
                            <ListPlus className="w-4 h-4" />
                          </div>
                        )}
                        <div>
                          <span className="font-bold block text-xs">
                            {msg.agenticAction.type === "clear_schedule"
                              ? "⚠️ Proposed Schedule Clearance"
                              : msg.agenticAction.type === "add_study_block"
                              ? "Proposed Schedule Block"
                              : "Proposed Task Breakdown"}
                          </span>
                          <span className="text-[var(--text-subtle)] text-[11px]">
                            {msg.agenticAction.summary}
                          </span>
                        </div>
                      </div>

                      {msg.isActionApplied ? (
                        <span className="text-[10px] px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200 font-bold border border-emerald-200 dark:border-emerald-800">
                          Applied ✓
                        </span>
                      ) : (
                        <span className="text-[10px] px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-200 font-bold border border-amber-200 dark:border-amber-800">
                          Awaiting Consent
                        </span>
                      )}
                    </div>

                    {/* Human Approval Gate */}
                    {!msg.isActionApplied && onApproveAgenticAction && (
                      <div className="flex items-center justify-end gap-2 pt-1">
                        <button
                          onClick={() => onDismissAgenticAction && onDismissAgenticAction(msg.id)}
                          className="px-3 py-1.5 text-xs rounded-xl text-[var(--text-subtle)] hover:text-[var(--text-main)] font-semibold"
                        >
                          Dismiss
                        </button>
                        <button
                          onClick={() => onApproveAgenticAction(msg.id, msg.agenticAction!)}
                          className="px-4 py-1.5 text-xs rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold flex items-center gap-1.5 shadow-2xs transition"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>Approve & Apply Live</span>
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {/* "Why this coaching strategy?" */}
                {msg.whyExplanation && (
                  <div className="mt-2.5 pt-2 border-t border-[var(--border-subtle)]">
                    <button
                      onClick={() =>
                        setExpandedWhyId(expandedWhyId === msg.id ? null : msg.id)
                      }
                      className="text-xs font-bold text-[#B84318] hover:underline flex items-center gap-1"
                    >
                      <HelpCircle className="w-3.5 h-3.5" />
                      {expandedWhyId === msg.id ? "Hide coaching rationale" : "Why this coaching strategy?"}
                    </button>
                    {expandedWhyId === msg.id && (
                      <p className="text-xs text-[var(--text-muted)] mt-1.5 pl-3 border-l-2 border-[#D96B43] italic">
                        {msg.whyExplanation}
                      </p>
                    )}
                  </div>
                )}
              </div>

              {/* Action Pills */}
              {msg.actions && msg.actions.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {msg.actions.map((act) => (
                    <button
                      key={act.id}
                      onClick={() => onSendMessage(act.label)}
                      className="text-xs px-3 py-1.5 bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:bg-[var(--bg-subtle)] hover:border-[#D96B43]/50 text-[var(--text-main)] font-semibold rounded-full shadow-2xs transition"
                    >
                      {act.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          );
        })}

        {/* Loading / Thinking Indicator */}
        {isLoading && (
          <div className="flex items-center gap-2.5 text-xs text-[#B84318] bg-[var(--bg-subtle)] border border-[var(--border-subtle)] rounded-2xl px-4 py-3 w-fit shadow-2xs animate-pulse">
            <Sparkles className="w-4 h-4 animate-spin text-[#B87A14]" />
            <span className="font-semibold text-sm">AIlearna is analyzing your schedule and thinking...</span>
          </div>
        )}
      </div>

      {/* Input Box */}
      <form onSubmit={handleSubmit} className="p-3 bg-[var(--bg-subtle)]/70 border-t border-[var(--border-subtle)] flex gap-2">
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          disabled={isLoading}
          placeholder={
            mode === "collaborative"
              ? "Ask AIlearna: 'Clear my schedule', 'Schedule study session for CS Thursday 2pm', 'Plan my upcoming week'..."
              : "Ask AIlearna: 'Audit my self-authored schedule', 'Check for burnout collisions', 'Add assignment'..."
          }
          className="flex-1 text-sm px-4 py-3 bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-2xl focus:outline-none focus:ring-2 focus:ring-[#D96B43]/20 shadow-2xs disabled:opacity-60 placeholder:text-[var(--text-subtle)]"
        />
        <button
          type="submit"
          disabled={isLoading || !inputText.trim()}
          aria-label="Send message"
          className="px-5 py-3 bg-[#D96B43] hover:bg-[#C85A32] disabled:opacity-50 text-white rounded-2xl shadow-xs transition flex items-center justify-center font-bold"
        >
          <Send className="w-4 h-4" aria-hidden="true" />
          <span className="sr-only">Send message</span>
        </button>
      </form>
    </div>
  );
};

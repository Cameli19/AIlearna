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
  Sparkle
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
  // Side-by-side drawer toggle props
  activeSidePane?: "none" | "schedule" | "tasks";
  onToggleSidePane?: (pane: "none" | "schedule" | "tasks") => void;
  // Human-in-the-loop action confirmations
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
    <div className="bg-white rounded-3xl border border-[#EFE8DF] shadow-sm flex flex-col h-full overflow-hidden">
      {/* Prominent Eye-Catching Coach Header */}
      <div className="px-5 py-3.5 border-b border-[#EFE8DF] flex items-center justify-between bg-gradient-to-r from-[#FAF7F2] via-white to-[#FAF7F2]">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#D96B43] via-[#E0A238] to-[#C85A32] flex items-center justify-center text-white text-base font-bold shadow-md shadow-[#D96B43]/20">
              ✨
            </div>
            <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-500 rounded-full border-2 border-white ring-1 ring-emerald-300" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-bold text-[#242B35] tracking-tight">Allearna AI Coach</h2>
              <span
                className={`text-[10px] px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wider ${
                  mode === "collaborative"
                    ? "bg-[#FBECE6] text-[#C85A32] border border-[#F2DEBF]"
                    : "bg-[#E6F0F0] text-[#3B7070] border border-[#D5EAE5]"
                }`}
              >
                {mode === "collaborative" ? "Collaborative" : "Student-Led"}
              </span>
            </div>
            <p className="text-[10px] text-slate-500">
              Proactive check-ins: {profile.nudgeCountToday}/{profile.nudgeCapDaily} today • Non-punitive & adaptive
            </p>
          </div>
        </div>

        {/* Side-by-Side & Mode Switch Actions */}
        <div className="flex items-center gap-1.5">
          {/* Side-by-Side Split View Toggles (Gemini UI Style) */}
          {onToggleSidePane && (
            <div className="hidden sm:flex items-center gap-1 bg-[#FAF7F2] p-1 rounded-xl border border-[#EFE8DF] text-[10px]">
              <button
                onClick={() => onToggleSidePane(activeSidePane === "schedule" ? "none" : "schedule")}
                className={`px-2 py-1 rounded-lg font-bold flex items-center gap-1 transition ${
                  activeSidePane === "schedule"
                    ? "bg-white text-[#D96B43] shadow-2xs border border-[#EFE8DF]"
                    : "text-slate-600 hover:text-[#242B35]"
                }`}
                title="Open Weekly Schedule alongside AI Coach"
              >
                <Calendar className="w-3 h-3" />
                <span>Schedule Split</span>
              </button>
              <button
                onClick={() => onToggleSidePane(activeSidePane === "tasks" ? "none" : "tasks")}
                className={`px-2 py-1 rounded-lg font-bold flex items-center gap-1 transition ${
                  activeSidePane === "tasks"
                    ? "bg-white text-[#3B7070] shadow-2xs border border-[#EFE8DF]"
                    : "text-slate-600 hover:text-[#242B35]"
                }`}
                title="Open Task List alongside AI Coach"
              >
                <Layers className="w-3 h-3" />
                <span>Tasks Split</span>
              </button>
            </div>
          )}

          {/* Mode Switcher Shortcut */}
          <button
            onClick={() => onSwitchMode(mode === "collaborative" ? "student_led" : "collaborative")}
            className="text-[11px] px-2.5 py-1.5 bg-white border border-[#EFE8DF] hover:bg-[#FAF7F2] text-[#242B35] rounded-xl font-bold shadow-2xs transition"
          >
            {mode === "collaborative" ? "Switch to Student-Led" : "Switch to Collaborative"}
          </button>
        </div>
      </div>

      {/* Fast Action Ribbon */}
      <div className="px-4 py-2 bg-[#FAF7F2]/60 border-b border-[#EFE8DF] flex items-center justify-between text-xs overflow-x-auto gap-2">
        <button
          onClick={onOpenSyllabusModal}
          className="text-[11px] px-2.5 py-1 bg-white border border-[#EFE8DF] text-[#785340] hover:bg-[#FAF7F2] rounded-xl font-semibold transition shrink-0 flex items-center gap-1 shadow-2xs"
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
          className="text-[11px] px-2.5 py-1 bg-white border border-[#EFE8DF] text-slate-700 hover:bg-[#FAF7F2] rounded-xl font-semibold transition shrink-0 flex items-center gap-1 shadow-2xs"
          title="Adjust schedule around changes"
        >
          <RotateCcw className="w-3 h-3 text-[#D96B43]" />
          Adjust Schedule
        </button>
      </div>

      {/* Message Stream */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3.5">
        {messages.map((msg) => {
          const isCoach = msg.sender === "coach";
          const isSystem = msg.sender === "system";
          const isReasoningCollapsed = collapsedReasoningIds[msg.id] ?? false;

          if (isSystem) {
            return (
              <div key={msg.id} className="text-center py-1">
                <span className="text-[11px] px-3 py-1 bg-[#FAF7F2] text-slate-600 rounded-full font-medium border border-[#EFE8DF]">
                  {msg.text}
                </span>
              </div>
            );
          }

          return (
            <div
              key={msg.id}
              className={`flex flex-col ${isCoach ? "items-start" : "items-end"} space-y-1`}
            >
              <div
                className={`max-w-[88%] rounded-2xl px-4 py-3 text-xs leading-relaxed shadow-2xs ${
                  isCoach
                    ? "bg-[#FAF7F2] text-[#242B35] rounded-tl-xs border border-[#EFE8DF]"
                    : "bg-[#D96B43] text-white rounded-tr-xs"
                }`}
              >
                {/* Visible Reasoning Box */}
                {isCoach && msg.reasoning && (
                  <div className="mb-2.5 rounded-2xl bg-white/95 border border-[#EFE8DF] p-2.5 text-[#242B35] text-[11px] shadow-2xs">
                    <button
                      onClick={() => toggleReasoning(msg.id)}
                      className="w-full flex items-center justify-between font-bold text-[#785340] text-[11px] hover:text-[#242B35] transition"
                    >
                      <span className="flex items-center gap-1.5">
                        <Brain className="w-3.5 h-3.5 text-[#D96B43]" />
                        <span>Allearna&apos;s Coaching Reasoning</span>
                      </span>
                      {isReasoningCollapsed ? (
                        <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                      ) : (
                        <ChevronUp className="w-3.5 h-3.5 text-slate-400" />
                      )}
                    </button>
                    {!isReasoningCollapsed && (
                      <p className="mt-1.5 text-slate-600 leading-relaxed font-normal pl-3 border-l-2 border-[#E0A238]">
                        {msg.reasoning}
                      </p>
                    )}
                  </div>
                )}

                <p className="whitespace-pre-line">{msg.text}</p>

                {/* Human-in-the-Loop Agentic Action Card (Proposals & Live Confirmations) */}
                {isCoach && msg.agenticAction && (
                  <div className="mt-3 p-3 rounded-2xl bg-white border border-[#EFE8DF] shadow-xs space-y-2">
                    <div className="flex items-center justify-between gap-2 border-b border-[#EFE8DF] pb-2">
                      <div className="flex items-center gap-2">
                        {msg.agenticAction.type === "add_study_block" ? (
                          <div className="w-6 h-6 rounded-lg bg-emerald-100 flex items-center justify-center text-emerald-700">
                            <CalendarCheck className="w-3.5 h-3.5" />
                          </div>
                        ) : (
                          <div className="w-6 h-6 rounded-lg bg-indigo-100 flex items-center justify-center text-indigo-700">
                            <ListPlus className="w-3.5 h-3.5" />
                          </div>
                        )}
                        <div>
                          <span className="font-bold text-[#242B35] block text-[11px]">
                            {msg.agenticAction.type === "add_study_block"
                              ? "Proposed Schedule Block"
                              : "Proposed Task Breakdown"}
                          </span>
                          <span className="text-slate-500 text-[10px]">
                            {msg.agenticAction.summary}
                          </span>
                        </div>
                      </div>

                      {msg.isActionApplied ? (
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold border border-emerald-200">
                          Applied ✓
                        </span>
                      ) : (
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 font-bold border border-amber-200">
                          Awaiting Approval
                        </span>
                      )}
                    </div>

                    {/* Human-in-the-Loop Action Confirmation Buttons */}
                    {!msg.isActionApplied && onApproveAgenticAction && (
                      <div className="flex items-center justify-end gap-2 pt-1">
                        <button
                          onClick={() => onDismissAgenticAction && onDismissAgenticAction(msg.id)}
                          className="px-2.5 py-1 text-[10px] rounded-lg text-slate-500 hover:text-slate-700 font-semibold"
                        >
                          Dismiss
                        </button>
                        <button
                          onClick={() => onApproveAgenticAction(msg.id, msg.agenticAction!)}
                          className="px-3 py-1 text-[10px] rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold flex items-center gap-1 shadow-2xs transition"
                        >
                          <Check className="w-3 h-3" />
                          <span>Approve & Add</span>
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {/* "Why?" Explanation Toggle */}
                {msg.whyExplanation && (
                  <div className="mt-2 pt-2 border-t border-[#EFE8DF]/80">
                    <button
                      onClick={() =>
                        setExpandedWhyId(expandedWhyId === msg.id ? null : msg.id)
                      }
                      className="text-[10px] font-bold text-[#D96B43] hover:text-[#C85A32] flex items-center gap-1"
                    >
                      <HelpCircle className="w-3 h-3" />
                      {expandedWhyId === msg.id ? "Hide rationale" : "Why this coaching strategy?"}
                    </button>
                    {expandedWhyId === msg.id && (
                      <p className="text-[11px] text-slate-600 mt-1 pl-3 border-l-2 border-[#D96B43] italic">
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
                      className="text-[10px] px-2.5 py-1 bg-white border border-[#EFE8DF] hover:bg-[#FAF7F2] hover:border-[#D96B43]/40 text-[#242B35] font-semibold rounded-full shadow-2xs transition"
                    >
                      {act.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          );
        })}

        {/* Loading / Thinking Indicator (Quick 5s response feedback) */}
        {isLoading && (
          <div className="flex items-center gap-2.5 text-xs text-[#D96B43] bg-[#FAF7F2] border border-[#EFE8DF] rounded-2xl px-3.5 py-2.5 w-fit shadow-2xs animate-pulse">
            <Sparkles className="w-3.5 h-3.5 animate-spin text-[#E0A238]" />
            <span className="font-semibold">Allearna is analyzing your schedule and thinking...</span>
          </div>
        )}
      </div>

      {/* Input Box */}
      <form onSubmit={handleSubmit} className="p-3 bg-[#FAF7F2]/60 border-t border-[#EFE8DF] flex gap-2">
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          disabled={isLoading}
          placeholder={
            mode === "collaborative"
              ? "Ask coach: 'Schedule study session for CS Thursday 2pm', 'Add essay due Friday'..."
              : "Ask coach: 'Audit my schedule', 'Schedule Bio study block', 'Add assignment'..."
          }
          className="flex-1 text-xs px-3.5 py-2.5 bg-white border border-[#EFE8DF] rounded-2xl focus:outline-none focus:ring-2 focus:ring-[#D96B43]/20 shadow-2xs disabled:opacity-60 placeholder:text-slate-400"
        />
        <button
          type="submit"
          disabled={isLoading || !inputText.trim()}
          className="px-4 py-2.5 bg-[#D96B43] hover:bg-[#C85A32] disabled:opacity-50 text-white rounded-2xl shadow-xs transition flex items-center justify-center font-bold"
        >
          <Send className="w-3.5 h-3.5" />
        </button>
      </form>
    </div>
  );
};

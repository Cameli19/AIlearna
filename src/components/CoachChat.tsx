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
  ListPlus
} from "lucide-react";
import { CoachMessage, CoachMode, StudentProfile } from "@/types/domain";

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
  onSwitchMode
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
    <div className="bg-white rounded-3xl border border-[#EFE8DF] shadow-xs flex flex-col h-full overflow-hidden">
      {/* Coach Header */}
      <div className="px-5 py-3.5 border-b border-[#EFE8DF] flex items-center justify-between bg-[#FAF7F2]/80">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-2xl bg-gradient-to-tr from-[#D96B43] to-[#E0A238] flex items-center justify-center text-white text-xs font-bold shadow-xs">
            ✨
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xs font-bold text-[#242B35]">Allearna AI Coach</h2>
              <span
                className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider ${
                  mode === "collaborative"
                    ? "bg-[#FBECE6] text-[#C85A32]"
                    : "bg-[#E6F0F0] text-[#3B7070]"
                }`}
              >
                {mode === "collaborative" ? "Collaborative" : "Student-Led"}
              </span>
            </div>
            <p className="text-[10px] text-slate-500">
              Gentle check-ins: {profile.nudgeCountToday}/{profile.nudgeCapDaily} today
            </p>
          </div>
        </div>

        {/* Mode Switcher Shortcut */}
        <div className="flex items-center gap-1">
          <button
            onClick={() => onSwitchMode(mode === "collaborative" ? "student_led" : "collaborative")}
            className="text-[11px] px-2.5 py-1 bg-white border border-[#EFE8DF] hover:bg-[#FAF7F2] text-[#242B35] rounded-xl font-semibold shadow-2xs transition"
          >
            Switch to {mode === "collaborative" ? "Student-Led" : "Collaborative"}
          </button>
        </div>
      </div>

      {/* Fast Action Ribbon */}
      <div className="px-4 py-2 bg-[#FAF7F2]/50 border-b border-[#EFE8DF] flex items-center justify-between text-xs overflow-x-auto gap-2">
        <button
          onClick={onOpenSyllabusModal}
          className="text-[11px] px-2.5 py-1 bg-white border border-[#EFE8DF] text-[#785340] hover:bg-[#FAF7F2] rounded-xl font-medium transition shrink-0 flex items-center gap-1 shadow-2xs"
        >
          📄 Import Syllabus
        </button>
        <button
          onClick={onTriggerWeeklyPlan}
          className="text-[11px] px-2.5 py-1 bg-[#D96B43] hover:bg-[#C85A32] text-white rounded-xl font-semibold shadow-xs transition shrink-0 flex items-center gap-1"
        >
          <Sparkles className="w-3 h-3" />
          Draft Weekly Plan
        </button>
        <button
          onClick={onFastForwardWeek}
          className="text-[11px] px-2.5 py-1 bg-white border border-[#EFE8DF] text-slate-700 hover:bg-[#FAF7F2] rounded-xl font-medium transition shrink-0 flex items-center gap-1 shadow-2xs"
          title="Adjust schedule around changes"
        >
          <RotateCcw className="w-3 h-3 text-slate-400" />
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
                {/* Visible Reasoning Box (Feature Requirement: Show coach's reasoning) */}
                {isCoach && msg.reasoning && (
                  <div className="mb-2.5 rounded-2xl bg-white/90 border border-[#EFE8DF] p-2.5 text-[#242B35] text-[11px] shadow-2xs">
                    <button
                      onClick={() => toggleReasoning(msg.id)}
                      className="w-full flex items-center justify-between font-semibold text-[#785340] text-[11px] hover:text-[#242B35] transition"
                    >
                      <span className="flex items-center gap-1.5">
                        <Brain className="w-3.5 h-3.5 text-[#D96B43]" />
                        <span>Allearna&apos;s Reasoning Process</span>
                      </span>
                      {isReasoningCollapsed ? (
                        <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                      ) : (
                        <ChevronUp className="w-3.5 h-3.5 text-slate-400" />
                      )}
                    </button>
                    {!isReasoningCollapsed && (
                      <p className="mt-1.5 text-slate-600 leading-relaxed font-normal pl-4 border-l-2 border-[#E0A238]">
                        {msg.reasoning}
                      </p>
                    )}
                  </div>
                )}

                <p className="whitespace-pre-line">{msg.text}</p>

                {/* Agentic Action Confirmation Card (Feature: Coach agentic ability to add blocks/tasks) */}
                {isCoach && msg.agenticAction && (
                  <div className="mt-2.5 p-2.5 rounded-xl bg-emerald-50/90 border border-emerald-200 text-emerald-950 text-[11px] flex items-center justify-between gap-2 shadow-2xs animate-in fade-in duration-300">
                    <div className="flex items-center gap-2">
                      {msg.agenticAction.type === "add_study_block" ? (
                        <CalendarCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                      ) : (
                        <ListPlus className="w-4 h-4 text-emerald-600 shrink-0" />
                      )}
                      <div>
                        <span className="font-bold text-emerald-900 block">
                          {msg.agenticAction.type === "add_study_block"
                            ? "📅 Scheduled to Calendar"
                            : "📋 Added to Tasks & Steps"}
                        </span>
                        <p className="text-emerald-700 text-[10px]">{msg.agenticAction.summary}</p>
                      </div>
                    </div>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-100/90 text-emerald-800 font-bold shrink-0">
                      Live on App
                    </span>
                  </div>
                )}

                {/* "Why?" Explanation Toggle */}
                {msg.whyExplanation && (
                  <div className="mt-2 pt-2 border-t border-[#EFE8DF]/80">
                    <button
                      onClick={() =>
                        setExpandedWhyId(expandedWhyId === msg.id ? null : msg.id)
                      }
                      className="text-[10px] font-semibold text-[#D96B43] hover:text-[#C85A32] flex items-center gap-1"
                    >
                      <HelpCircle className="w-3 h-3" />
                      {expandedWhyId === msg.id ? "Hide rationale" : "Why this coaching strategy?"}
                    </button>
                    {expandedWhyId === msg.id && (
                      <p className="text-[11px] text-slate-600 mt-1 pl-4 border-l-2 border-[#D96B43] italic">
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
                      className="text-[10px] px-2.5 py-1 bg-white border border-[#EFE8DF] hover:bg-[#FAF7F2] hover:border-[#D96B43]/40 text-[#242B35] font-medium rounded-full shadow-2xs transition"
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
          <div className="flex items-center gap-2 text-xs text-[#D96B43] bg-[#FAF7F2] border border-[#EFE8DF] rounded-2xl px-3 py-2 w-fit animate-pulse">
            <Sparkles className="w-3.5 h-3.5 animate-spin text-[#E0A238]" />
            <span className="font-medium">Allearna is analyzing your schedule and thinking...</span>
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
          className="px-4 py-2.5 bg-[#D96B43] hover:bg-[#C85A32] disabled:opacity-50 text-white rounded-2xl shadow-xs transition flex items-center justify-center"
        >
          <Send className="w-3.5 h-3.5" />
        </button>
      </form>
    </div>
  );
};

"use client";

import React, { useState } from "react";
import {
  Send,
  Sparkles,
  HelpCircle,
  CheckCircle,
  Compass,
  ArrowRight,
  Shield,
  Clock,
  RotateCcw,
  Brain,
  ChevronDown,
  ChevronUp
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
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm flex flex-col h-full overflow-hidden">
      {/* Coach Drawer Header */}
      <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-indigo-600 to-violet-500 flex items-center justify-center text-white text-xs font-bold shadow-2xs">
            ✨
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xs font-bold text-slate-900">Allearna AI Coach</h2>
              <span className={`text-[10px] px-2 py-0.2 rounded-full font-medium ${
                mode === "collaborative"
                  ? "bg-indigo-100 text-indigo-700"
                  : "bg-emerald-100 text-emerald-800"
              }`}>
                {mode === "collaborative" ? "Collaborative Mode" : "Student-led Mode"}
              </span>
            </div>
            <p className="text-[10px] text-slate-500">Gentle check-ins: {profile.nudgeCountToday}/{profile.nudgeCapDaily} today</p>
          </div>
        </div>

        {/* Mode Switcher Shortcut */}
        <div className="flex items-center gap-1">
          <button
            onClick={() => onSwitchMode(mode === "collaborative" ? "student_led" : "collaborative")}
            className="text-[11px] px-2.5 py-1 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-lg font-medium shadow-2xs transition"
          >
            Switch to {mode === "collaborative" ? "Student-led" : "Collaborative"}
          </button>
        </div>
      </div>

      {/* Fast Action Ribbon */}
      <div className="px-4 py-2 bg-indigo-50/30 border-b border-indigo-100/60 flex items-center justify-between text-xs overflow-x-auto gap-2">
        <button
          onClick={onOpenSyllabusModal}
          className="text-[11px] px-2.5 py-1 bg-white border border-indigo-200 text-indigo-700 hover:bg-indigo-50 rounded-lg font-medium transition shrink-0 flex items-center gap-1"
        >
          📄 Import Syllabus
        </button>
        <button
          onClick={onTriggerWeeklyPlan}
          className="text-[11px] px-2.5 py-1 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium shadow-2xs transition shrink-0 flex items-center gap-1"
        >
          <Sparkles className="w-3 h-3" />
          Draft Weekly Plan
        </button>
        <button
          onClick={onFastForwardWeek}
          className="text-[11px] px-2.5 py-1 bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 rounded-lg font-medium transition shrink-0 flex items-center gap-1"
          title="Simulate manager adding an unexpected shift or schedule change"
        >
          <RotateCcw className="w-3 h-3 text-slate-400" />
          Simulate Shift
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
                <span className="text-[11px] px-3 py-1 bg-slate-100 text-slate-600 rounded-full font-medium">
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
                    ? "bg-slate-100/90 text-slate-800 rounded-tl-sm border border-slate-200/50"
                    : "bg-indigo-600 text-white rounded-tr-sm"
                }`}
              >
                {/* Visible Reasoning Box (Feature Requirement: Show coach's reasoning) */}
                {isCoach && msg.reasoning && (
                  <div className="mb-2.5 rounded-xl bg-violet-50/90 border border-violet-100/80 p-2.5 text-violet-900 text-[11px]">
                    <button
                      onClick={() => toggleReasoning(msg.id)}
                      className="w-full flex items-center justify-between font-semibold text-violet-800 text-[11px] hover:text-violet-950 transition"
                    >
                      <span className="flex items-center gap-1.5">
                        <Brain className="w-3.5 h-3.5 text-violet-600" />
                        <span>Allearna&apos;s Reasoning Process</span>
                      </span>
                      {isReasoningCollapsed ? (
                        <ChevronDown className="w-3.5 h-3.5 text-violet-500" />
                      ) : (
                        <ChevronUp className="w-3.5 h-3.5 text-violet-500" />
                      )}
                    </button>
                    {!isReasoningCollapsed && (
                      <p className="mt-1.5 text-violet-700/90 leading-relaxed font-normal pl-5 border-l-2 border-violet-300">
                        {msg.reasoning}
                      </p>
                    )}
                  </div>
                )}

                <p className="whitespace-pre-line">{msg.text}</p>

                {/* "Why?" Explanation Toggle */}
                {msg.whyExplanation && (
                  <div className="mt-2 pt-2 border-t border-slate-200/60">
                    <button
                      onClick={() =>
                        setExpandedWhyId(expandedWhyId === msg.id ? null : msg.id)
                      }
                      className="text-[10px] font-semibold text-indigo-600 hover:text-indigo-800 flex items-center gap-1"
                    >
                      <HelpCircle className="w-3 h-3" />
                      {expandedWhyId === msg.id ? "Hide rationale" : "Why this suggestion?"}
                    </button>
                    {expandedWhyId === msg.id && (
                      <p className="text-[11px] text-slate-600 mt-1 pl-4 border-l-2 border-indigo-400 italic">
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
                      className="text-[10px] px-2.5 py-1 bg-white border border-slate-200 hover:bg-indigo-50 hover:border-indigo-200 text-slate-700 font-medium rounded-full shadow-2xs transition"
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
          <div className="flex items-center gap-2 text-xs text-indigo-600 bg-indigo-50/70 border border-indigo-100 rounded-xl px-3 py-2 w-fit animate-pulse">
            <Sparkles className="w-3.5 h-3.5 animate-spin" />
            <span className="font-medium">Allearna is analyzing your schedule and thinking...</span>
          </div>
        )}
      </div>

      {/* Input Box (Quick Capture A1) */}
      <form onSubmit={handleSubmit} className="p-3 bg-slate-50/70 border-t border-slate-100 flex gap-2">
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          disabled={isLoading}
          placeholder={
            mode === "collaborative"
              ? "Ask coach: 'I'm feeling overwhelmed', 'extra shift Thursday 4-8', or chat..."
              : "Ask coach to audit your hours, flag cramming risks, or suggest adjustments..."
          }
          className="flex-1 text-xs px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 shadow-2xs disabled:opacity-60"
        />
        <button
          type="submit"
          disabled={isLoading || !inputText.trim()}
          className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-xl shadow-2xs transition flex items-center justify-center"
        >
          <Send className="w-3.5 h-3.5" />
        </button>
      </form>
    </div>
  );
};

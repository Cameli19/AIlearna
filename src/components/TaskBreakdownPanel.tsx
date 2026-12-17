"use client";

import React, { useState } from "react";
import {
  CheckCircle2,
  Circle,
  Clock,
  Sparkles,
  ChevronDown,
  ChevronUp,
  FileText,
  AlertCircle
} from "lucide-react";
import { Assignment, AssignmentStep, Course, CoachMode } from "@/types/domain";

interface TaskBreakdownPanelProps {
  assignments: Assignment[];
  courses: Course[];
  mode: CoachMode;
  onToggleStepDone: (stepId: string) => void;
  onRecordTimeCheck: (stepId: string, check: "less" | "about" | "more") => void;
  onRequestBreakdown: (assignmentId: string, showMe: boolean) => void;
}

export const TaskBreakdownPanel: React.FC<TaskBreakdownPanelProps> = ({
  assignments,
  courses,
  mode,
  onToggleStepDone,
  onRecordTimeCheck,
  onRequestBreakdown
}) => {
  const [expandedAssignmentId, setExpandedAssignmentId] = useState<string | null>(
    assignments[0]?.id || null
  );

  const getCourse = (courseId: string) => courses.find((c) => c.id === courseId);

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm flex flex-col h-full overflow-hidden">
      {/* Header */}
      <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
        <div className="flex items-center gap-2">
          <FileText className="w-4 h-4 text-indigo-600" />
          <h2 className="text-sm font-semibold text-slate-900">Multi-Course Tasks & Steps</h2>
        </div>
        <span className="text-xs text-slate-500 font-medium">
          {assignments.length} assignments
        </span>
      </div>

      {/* Assignments List */}
      <div className="p-4 overflow-y-auto space-y-3 flex-1">
        {assignments.map((assignment) => {
          const course = getCourse(assignment.courseId);
          const isExpanded = expandedAssignmentId === assignment.id;
          const completedSteps = assignment.steps.filter((s) => s.status === "done").length;
          const totalSteps = assignment.steps.length;
          const progressPct = totalSteps > 0 ? Math.round((completedSteps / totalSteps) * 100) : 0;

          return (
            <div
              key={assignment.id}
              className="border border-slate-200/90 rounded-xl overflow-hidden bg-white shadow-2xs transition"
            >
              {/* Accordion Head */}
              <div
                onClick={() => setExpandedAssignmentId(isExpanded ? null : assignment.id)}
                className="p-3.5 flex items-center justify-between cursor-pointer hover:bg-slate-50/70 select-none"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-slate-100 text-slate-700">
                      {course?.badgeLabel || "Course"}
                    </span>
                    <h3 className="text-xs font-semibold text-slate-900">{assignment.title}</h3>
                  </div>
                  <div className="flex items-center gap-3 text-[11px] text-slate-500">
                    <span>Due: {assignment.dueDay} ({assignment.dueDate})</span>
                    <span>•</span>
                    <span>{assignment.steps.length} steps</span>
                    <span>•</span>
                    <span className="font-medium text-emerald-600">{progressPct}% complete</span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onRequestBreakdown(assignment.id, false);
                    }}
                    className="text-[11px] px-2.5 py-1 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 rounded-lg font-medium transition flex items-center gap-1"
                    title="Break down with AI"
                  >
                    <Sparkles className="w-3 h-3" />
                    Break Down
                  </button>
                  {isExpanded ? (
                    <ChevronUp className="w-4 h-4 text-slate-400" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-slate-400" />
                  )}
                </div>
              </div>

              {/* Progress bar line */}
              <div className="w-full bg-slate-100 h-1">
                <div
                  className="bg-emerald-500 h-1 transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>

              {/* Steps Body */}
              {isExpanded && (
                <div className="p-3 bg-slate-50/50 border-t border-slate-100 space-y-2">
                  {/* Mode-aware action: "Show me" / "Let me try" (B3) */}
                  <div className="flex items-center justify-between text-[11px] text-slate-500 pb-1">
                    <span>Step Milestones (Capped at 90m)</span>
                    <div className="flex gap-2">
                      <button
                        onClick={() => onRequestBreakdown(assignment.id, true)}
                        className="text-indigo-600 hover:text-indigo-800 font-medium"
                      >
                        &quot;Show me how&quot; (B3)
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    {assignment.steps.map((step) => {
                      const isDone = step.status === "done";
                      return (
                        <div
                          key={step.id}
                          className={`p-2.5 rounded-lg border text-xs transition ${
                            isDone
                              ? "bg-slate-100/60 border-slate-200 text-slate-500"
                              : "bg-white border-slate-200 text-slate-800 shadow-2xs"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => onToggleStepDone(step.id)}
                                className="text-slate-400 hover:text-emerald-600 transition"
                              >
                                {isDone ? (
                                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                                ) : (
                                  <Circle className="w-4 h-4" />
                                )}
                              </button>
                              <span className={isDone ? "line-through text-slate-400" : "font-medium"}>
                                {step.title}
                              </span>
                            </div>
                            <span className="text-[11px] text-slate-500 font-mono shrink-0">
                              ~{step.estimatedMins}m
                            </span>
                          </div>

                          {/* One-tap time check (D4): "Took less / about / more" */}
                          {isDone && (
                            <div className="mt-2 pt-1.5 border-t border-slate-200/50 flex items-center justify-between text-[10px]">
                              <span className="text-slate-500">Actual time check (D4):</span>
                              <div className="flex gap-1">
                                {(["less", "about", "more"] as const).map((opt) => (
                                  <button
                                    key={opt}
                                    onClick={() => onRecordTimeCheck(step.id, opt)}
                                    className={`px-2 py-0.5 rounded capitalize transition font-medium ${
                                      step.actualTimeCheck === opt
                                        ? "bg-indigo-600 text-white"
                                        : "bg-slate-200/70 text-slate-600 hover:bg-slate-300"
                                    }`}
                                  >
                                    {opt}
                                  </button>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

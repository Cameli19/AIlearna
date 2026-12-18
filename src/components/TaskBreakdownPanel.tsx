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
  AlertCircle,
  Plus,
  Compass,
  Lightbulb,
  Check,
  X,
  Target,
  ShieldCheck,
  Coffee,
  HelpCircle
} from "lucide-react";
import { Assignment, AssignmentStep, Course, CoachMode, IfThenPlan, WOOPGoal } from "@/types/domain";

interface TaskBreakdownPanelProps {
  assignments: Assignment[];
  courses: Course[];
  mode: CoachMode;
  onToggleStepDone: (stepId: string) => void;
  onRecordTimeCheck: (stepId: string, check: "less" | "about" | "more") => void;
  onRequestBreakdown: (assignmentId: string, showMe: boolean, clarifyingAnswers?: string) => void;
  onAddNewAssignment?: (newAssignment: Assignment) => void;
  onUpdateIfThenPlan?: (assignmentId: string, plan: IfThenPlan) => void;
  onUpdateWOOPGoal?: (assignmentId: string, woop: WOOPGoal) => void;
}

export const TaskBreakdownPanel: React.FC<TaskBreakdownPanelProps> = ({
  assignments,
  courses,
  mode,
  onToggleStepDone,
  onRecordTimeCheck,
  onRequestBreakdown,
  onAddNewAssignment,
  onUpdateIfThenPlan,
  onUpdateWOOPGoal
}) => {
  const [activeTab, setActiveTab] = useState<"active" | "completed">("active");
  const [expandedAssignmentId, setExpandedAssignmentId] = useState<string | null>(
    assignments[0]?.id || null
  );

  // Add Task Modal State
  const [isAddTaskOpen, setIsAddTaskOpen] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [newTaskCategory, setNewTaskCategory] = useState<"course" | "general" | "chore" | "wellness">("course");
  const [newTaskCourseId, setNewTaskCourseId] = useState(courses[0]?.id || "general");
  const [newTaskDueDay, setNewTaskDueDay] = useState<"Mon" | "Tue" | "Wed" | "Thu" | "Fri" | "Sat" | "Sun">("Fri");
  const [newTaskEstHours, setNewTaskEstHours] = useState(2);
  const [newTaskObstacle, setNewTaskObstacle] = useState("");
  const [newTaskAction, setNewTaskAction] = useState("");

  // Clarification questions modal state before breakdown
  const [clarifyingAssignment, setClarifyingAssignment] = useState<Assignment | null>(null);
  const [clarifyingScope, setClarifyingScope] = useState("");
  const [clarifyingDifficulty, setClarifyingDifficulty] = useState<"starter" | "familiar" | "challenging">("familiar");

  // If-Then & WOOP editor modal state
  const [editingPlanAssignment, setEditingPlanAssignment] = useState<Assignment | null>(null);
  const [planType, setPlanType] = useState<"if-then" | "woop">("if-then");
  const [ifObstacle, setIfObstacle] = useState("");
  const [thenAction, setThenAction] = useState("");
  const [woopWish, setWoopWish] = useState("");
  const [woopOutcome, setWoopOutcome] = useState("");
  const [woopObstacle, setWoopObstacle] = useState("");
  const [woopPlan, setWoopPlan] = useState("");

  const getCourse = (courseId: string) => courses.find((c) => c.id === courseId);

  // Filter Active vs. Completed tasks
  const activeAssignments = assignments.filter((a) => {
    const totalSteps = a.steps.length;
    const completedSteps = a.steps.filter((s) => s.status === "done").length;
    return totalSteps === 0 || completedSteps < totalSteps;
  });

  const completedAssignments = assignments.filter((a) => {
    const totalSteps = a.steps.length;
    const completedSteps = a.steps.filter((s) => s.status === "done").length;
    return totalSteps > 0 && completedSteps === totalSteps;
  });

  const currentList = activeTab === "active" ? activeAssignments : completedAssignments;

  const handleSaveNewTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;

    const newId = `as-${Date.now()}`;
    const estMins = Math.max(30, newTaskEstHours * 60);

    const initialSteps: AssignmentStep[] = [
      {
        id: `st-${newId}-1`,
        assignmentId: newId,
        title: newTaskCategory === "chore" ? `Prep supplies and setup for ${newTaskTitle}` : `Review prompt & plan outline for ${newTaskTitle}`,
        estimatedMins: Math.min(45, Math.round(estMins * 0.3)),
        status: "todo",
        order: 1
      },
      {
        id: `st-${newId}-2`,
        assignmentId: newId,
        title: `Core execution: ${newTaskTitle}`,
        estimatedMins: Math.min(90, Math.round(estMins * 0.5)),
        status: "todo",
        order: 2
      },
      {
        id: `st-${newId}-3`,
        assignmentId: newId,
        title: newTaskCategory === "chore" ? `Finish up and put items away` : `Review rubric & proofread submission`,
        estimatedMins: Math.min(30, Math.round(estMins * 0.2)),
        status: "todo",
        order: 3
      }
    ];

    const ifThenPlan: IfThenPlan | undefined =
      newTaskObstacle.trim() && newTaskAction.trim()
        ? {
            obstacle: newTaskObstacle.trim(),
            plan: newTaskAction.trim(),
            author: mode === "student_led" ? "student" : "coach_suggested"
          }
        : undefined;

    const createdAssignment: Assignment = {
      id: newId,
      courseId: newTaskCategory === "course" ? newTaskCourseId : "general",
      category: newTaskCategory,
      title: newTaskTitle.trim(),
      dueDate: "2026-10-23",
      dueDay: newTaskDueDay,
      dueTime: "23:59",
      estimatedTotalMins: estMins,
      status: "scheduled",
      steps: initialSteps,
      ifThenPlan
    };

    if (onAddNewAssignment) {
      onAddNewAssignment(createdAssignment);
    }
    setExpandedAssignmentId(newId);
    setIsAddTaskOpen(false);
    setNewTaskTitle("");
    setNewTaskObstacle("");
    setNewTaskAction("");
  };

  const handleStartBreakdownWithClarification = (assignment: Assignment) => {
    // If the task already has detailed steps or user is familiar, proceed directly
    // Otherwise open clarification modal to avoid generic steps
    setClarifyingAssignment(assignment);
    setClarifyingScope("");
  };

  const handleConfirmClarification = () => {
    if (!clarifyingAssignment) return;
    const clarifyingNotes = `Complexity: ${clarifyingDifficulty}. Details: ${clarifyingScope || "Standard project scope"}`;
    onRequestBreakdown(clarifyingAssignment.id, false, clarifyingNotes);
    setClarifyingAssignment(null);
  };

  const handleOpenPlanModal = (assignment: Assignment, type: "if-then" | "woop") => {
    setEditingPlanAssignment(assignment);
    setPlanType(type);
    if (type === "if-then") {
      setIfObstacle(assignment.ifThenPlan?.obstacle || "");
      setThenAction(assignment.ifThenPlan?.plan || "");
    } else {
      setWoopWish(assignment.woop?.wish || "");
      setWoopOutcome(assignment.woop?.outcome || "");
      setWoopObstacle(assignment.woop?.obstacle || "");
      setWoopPlan(assignment.woop?.plan || "");
    }
  };

  const handleSavePlan = () => {
    if (!editingPlanAssignment) return;

    if (planType === "if-then" && onUpdateIfThenPlan) {
      onUpdateIfThenPlan(editingPlanAssignment.id, {
        obstacle: ifObstacle.trim(),
        plan: thenAction.trim(),
        author: mode === "student_led" ? "student" : "coach_suggested"
      });
    } else if (planType === "woop" && onUpdateWOOPGoal) {
      onUpdateWOOPGoal(editingPlanAssignment.id, {
        wish: woopWish.trim(),
        outcome: woopOutcome.trim(),
        obstacle: woopObstacle.trim(),
        plan: woopPlan.trim()
      });
    }
    setEditingPlanAssignment(null);
  };

  return (
    <div className="bg-white rounded-3xl border border-[#EFE8DF] shadow-xs flex flex-col h-full overflow-hidden">
      {/* Header with Navigation & + Add Task */}
      <div className="px-5 py-3 border-b border-[#EFE8DF] flex items-center justify-between bg-[#FAF7F2]/80">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-2xl bg-gradient-to-tr from-[#3B7070] to-[#5C9494] flex items-center justify-center text-white text-xs font-bold shadow-xs">
            📋
          </div>
          <div>
            <h2 className="text-xs font-bold text-[#242B35]">Tasks, Chores & Micro-Steps</h2>
            <p className="text-[10px] text-slate-500">Deconstruct academic & personal responsibilities</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Active vs Completed Tabs */}
          <div className="flex bg-[#EFE8DF]/60 p-0.5 rounded-xl border border-[#EFE8DF] text-[11px]">
            <button
              onClick={() => setActiveTab("active")}
              className={`px-2.5 py-1 rounded-lg font-bold transition ${
                activeTab === "active"
                  ? "bg-white text-[#242B35] shadow-2xs"
                  : "text-slate-500 hover:text-[#242B35]"
              }`}
            >
              Active ({activeAssignments.length})
            </button>
            <button
              onClick={() => setActiveTab("completed")}
              className={`px-2.5 py-1 rounded-lg font-bold transition ${
                activeTab === "completed"
                  ? "bg-white text-[#242B35] shadow-2xs"
                  : "text-slate-500 hover:text-[#242B35]"
              }`}
            >
              Completed ({completedAssignments.length})
            </button>
          </div>

          {/* + Add Task Button */}
          <button
            onClick={() => setIsAddTaskOpen(true)}
            className="flex items-center gap-1 text-[11px] px-3 py-1 bg-[#D96B43] hover:bg-[#C85A32] text-white rounded-xl font-bold shadow-xs transition shrink-0"
            title="Add a course assignment, general task, or chore"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Task</span>
          </button>
        </div>
      </div>

      {/* Task List */}
      <div className="p-4 overflow-y-auto space-y-3 flex-1">
        {currentList.length === 0 ? (
          <div className="text-center py-12 px-4 border-2 border-dashed border-[#EFE8DF] rounded-2xl bg-[#FAF7F2]/40">
            <p className="text-xs font-semibold text-[#242B35]">
              {activeTab === "active" ? "No active tasks in your queue!" : "No completed tasks yet."}
            </p>
            <p className="text-[11px] text-slate-500 mt-1 max-w-sm mx-auto">
              {activeTab === "active"
                ? "Click '+ Add Task' above to add course assignments, personal chores (like laundry or groceries), or study milestones."
                : "Complete steps using the checkmark circles to see finished tasks archive here cleanly."}
            </p>
            {activeTab === "active" && (
              <button
                onClick={() => setIsAddTaskOpen(true)}
                className="mt-3 text-xs px-3.5 py-1.5 bg-[#D96B43] text-white rounded-xl font-bold hover:bg-[#C85A32] transition"
              >
                + Add First Task
              </button>
            )}
          </div>
        ) : (
          currentList.map((assignment) => {
            const course = getCourse(assignment.courseId);
            const isExpanded = expandedAssignmentId === assignment.id;
            const completedSteps = assignment.steps.filter((s) => s.status === "done").length;
            const totalSteps = assignment.steps.length;
            const progressPct = totalSteps > 0 ? Math.round((completedSteps / totalSteps) * 100) : 0;
            const isChore = assignment.category === "chore" || assignment.category === "general";

            return (
              <div
                key={assignment.id}
                className="border border-[#EFE8DF] rounded-2xl overflow-hidden bg-white shadow-2xs transition"
              >
                {/* Accordion Header */}
                <div
                  onClick={() => setExpandedAssignmentId(isExpanded ? null : assignment.id)}
                  className="p-3.5 flex items-center justify-between cursor-pointer hover:bg-[#FAF7F2]/60 select-none"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-md uppercase tracking-wider ${
                          isChore
                            ? "bg-[#EFE8DF] text-[#785340]"
                            : "bg-[#FBECE6] text-[#C85A32]"
                        }`}
                      >
                        {isChore ? (assignment.category === "chore" ? "Chore" : "General") : (course?.badgeLabel || "Course")}
                      </span>
                      <h3 className="text-xs font-bold text-[#242B35]">{assignment.title}</h3>
                    </div>
                    <div className="flex items-center gap-2.5 text-[11px] text-slate-500">
                      <span>Due: <strong>{assignment.dueDay}</strong></span>
                      <span>•</span>
                      <span>{assignment.steps.length} steps</span>
                      <span>•</span>
                      <span className="font-semibold text-emerald-600">{progressPct}% complete</span>
                      {assignment.ifThenPlan && (
                        <>
                          <span>•</span>
                          <span className="text-[10px] px-1.5 py-0.2 bg-[#FDF3E3] text-[#B87A14] rounded-md font-medium border border-[#F2DEBF]">
                            If-Then Ready
                          </span>
                        </>
                      )}
                      {assignment.woop && (
                        <>
                          <span>•</span>
                          <span className="text-[10px] px-1.5 py-0.2 bg-[#E6F0F0] text-[#3B7070] rounded-md font-medium border border-[#D5EAE5]">
                            WOOP Set
                          </span>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {/* Break Down Button */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleStartBreakdownWithClarification(assignment);
                      }}
                      className="text-[11px] px-2.5 py-1 bg-[#F5F0E8] text-[#242B35] hover:bg-[#EFE8DF] border border-[#EFE8DF] rounded-xl font-semibold transition flex items-center gap-1 shadow-2xs"
                      title="Analyze task and break down into custom micro-steps"
                    >
                      <Sparkles className="w-3 h-3 text-[#D96B43]" />
                      <span>Break Down</span>
                    </button>
                    {isExpanded ? (
                      <ChevronUp className="w-4 h-4 text-slate-400" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-slate-400" />
                    )}
                  </div>
                </div>

                {/* Progress bar line */}
                <div className="w-full bg-[#FAF7F2] h-1.5 border-t border-[#EFE8DF]/60">
                  <div
                    className="bg-emerald-500 h-1.5 transition-all duration-300"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>

                {/* Steps Body */}
                {isExpanded && (
                  <div className="p-3.5 bg-[#FAF7F2]/50 border-t border-[#EFE8DF] space-y-3">
                    {/* Behavioral Tools: If-Then & WOOP Action Ribbon */}
                    <div className="flex flex-wrap items-center justify-between gap-2 p-2 bg-white rounded-xl border border-[#EFE8DF] text-[11px]">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-slate-600">Executive Scaffolds:</span>
                        <button
                          onClick={() => handleOpenPlanModal(assignment, "if-then")}
                          className="px-2 py-0.5 rounded-lg bg-[#FDF3E3] hover:bg-[#FBE9CE] text-[#B87A14] font-medium border border-[#F2DEBF] transition flex items-center gap-1"
                        >
                          <Target className="w-3 h-3" />
                          <span>{assignment.ifThenPlan ? "Edit If-Then Plan" : "+ Add If-Then Plan"}</span>
                        </button>
                        <button
                          onClick={() => handleOpenPlanModal(assignment, "woop")}
                          className="px-2 py-0.5 rounded-lg bg-[#E6F0F0] hover:bg-[#D5EAE5] text-[#3B7070] font-medium border border-[#D5EAE5] transition flex items-center gap-1"
                        >
                          <Compass className="w-3 h-3" />
                          <span>{assignment.woop ? "Edit WOOP Goal" : "+ Add WOOP Goal"}</span>
                        </button>
                      </div>

                      <button
                        onClick={() => onRequestBreakdown(assignment.id, true)}
                        className="text-[#D96B43] hover:text-[#C85A32] font-semibold text-[11px]"
                      >
                        &quot;Show me how to start&quot;
                      </button>
                    </div>

                    {/* Display Active If-Then Card if present */}
                    {assignment.ifThenPlan && (
                      <div className="p-2.5 rounded-xl bg-[#FDF3E3]/60 border border-[#F2DEBF] text-[11px] text-[#785340] space-y-1">
                        <div className="flex items-center justify-between font-bold text-[#B87A14]">
                          <span className="flex items-center gap-1">
                            <ShieldCheck className="w-3.5 h-3.5" />
                            <span>Implementation Intention (If-Then)</span>
                          </span>
                          <span className="text-[10px] text-slate-500 font-normal">
                            Author: {assignment.ifThenPlan.author === "student" ? "You" : "Coach"}
                          </span>
                        </div>
                        <p>
                          <strong>IF:</strong> &ldquo;{assignment.ifThenPlan.obstacle}&rdquo;
                        </p>
                        <p>
                          <strong>THEN:</strong> &ldquo;{assignment.ifThenPlan.plan}&rdquo;
                        </p>
                      </div>
                    )}

                    {/* Display WOOP Card if present */}
                    {assignment.woop && (
                      <div className="p-2.5 rounded-xl bg-[#E6F0F0]/60 border border-[#D5EAE5] text-[11px] text-[#2D5A5A] space-y-1">
                        <div className="flex items-center justify-between font-bold text-[#3B7070]">
                          <span className="flex items-center gap-1">
                            <Compass className="w-3.5 h-3.5" />
                            <span>WOOP Framework</span>
                          </span>
                        </div>
                        <div className="grid grid-cols-2 gap-2 text-[10px]">
                          <div><strong>Wish:</strong> {assignment.woop.wish}</div>
                          <div><strong>Outcome:</strong> {assignment.woop.outcome}</div>
                          <div><strong>Obstacle:</strong> {assignment.woop.obstacle}</div>
                          <div><strong>Plan:</strong> {assignment.woop.plan}</div>
                        </div>
                      </div>
                    )}

                    {/* Micro-steps checklist */}
                    <div className="space-y-1.5">
                      {assignment.steps.map((step) => {
                        const isDone = step.status === "done";
                        return (
                          <div
                            key={step.id}
                            className={`p-2.5 rounded-xl border text-xs transition ${
                              isDone
                                ? "bg-[#FAF7F2]/80 border-[#EFE8DF] text-slate-400"
                                : "bg-white border-[#EFE8DF] text-[#242B35] shadow-2xs"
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
                                    <Circle className="w-4 h-4 text-slate-300" />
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

                            {/* Self-Calibration Variance Check */}
                            {isDone && (
                              <div className="mt-2 pt-1.5 border-t border-[#EFE8DF] flex items-center justify-between text-[10px]">
                                <span className="text-slate-500">How long did this step take?</span>
                                <div className="flex gap-1">
                                  {(["less", "about", "more"] as const).map((opt) => (
                                    <button
                                      key={opt}
                                      onClick={() => onRecordTimeCheck(step.id, opt)}
                                      className={`px-2 py-0.5 rounded-md capitalize transition font-bold ${
                                        step.actualTimeCheck === opt
                                          ? "bg-[#D96B43] text-white"
                                          : "bg-slate-100 text-slate-600 hover:bg-slate-200"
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
          })
        )}
      </div>

      {/* Modal: + Add Task Form */}
      {isAddTaskOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-[#EFE8DF] overflow-hidden flex flex-col">
            <div className="px-6 py-4 border-b border-[#EFE8DF] flex items-center justify-between bg-[#FAF7F2]">
              <div className="flex items-center gap-2">
                <Plus className="w-4 h-4 text-[#D96B43]" />
                <h3 className="font-bold text-sm text-[#242B35]">Add Assignment or Chore</h3>
              </div>
              <button
                onClick={() => setIsAddTaskOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-md"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveNewTask} className="p-6 space-y-4 text-xs">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  Task Title or Description
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Organic Chemistry Problem Set #3, Wash Dishes, or Grocery Run"
                  value={newTaskTitle}
                  onChange={(e) => setNewTaskTitle(e.target.value)}
                  className="w-full px-3 py-2 border border-[#EFE8DF] rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-[#D96B43]/20"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Category</label>
                  <select
                    value={newTaskCategory}
                    onChange={(e) => setNewTaskCategory(e.target.value as any)}
                    className="w-full px-2.5 py-2 border border-[#EFE8DF] rounded-xl text-xs bg-white"
                  >
                    <option value="course">Course Assignment</option>
                    <option value="general">General Personal Task</option>
                    <option value="chore">Household Chore</option>
                    <option value="wellness">Health & Wellness</option>
                  </select>
                </div>

                {newTaskCategory === "course" && (
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Course</label>
                    <select
                      value={newTaskCourseId}
                      onChange={(e) => setNewTaskCourseId(e.target.value)}
                      className="w-full px-2.5 py-2 border border-[#EFE8DF] rounded-xl text-xs bg-white"
                    >
                      {courses.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.code}: {c.name}
                        </option>
                      ))}
                      <option value="general">Other / Independent</option>
                    </select>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Target Due Day</label>
                  <select
                    value={newTaskDueDay}
                    onChange={(e) => setNewTaskDueDay(e.target.value as any)}
                    className="w-full px-2.5 py-2 border border-[#EFE8DF] rounded-xl text-xs bg-white"
                  >
                    {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Due Date (Calendar)</label>
                  <input
                    type="date"
                    defaultValue="2026-10-23"
                    id="new-task-due-date-input"
                    className="w-full px-2.5 py-2 border border-[#EFE8DF] rounded-xl text-xs bg-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Est. Hours</label>
                  <input
                    type="number"
                    min={0.5}
                    max={20}
                    step={0.5}
                    value={newTaskEstHours}
                    onChange={(e) => setNewTaskEstHours(Number(e.target.value) || 2)}
                    className="w-full px-3 py-2 border border-[#EFE8DF] rounded-xl text-xs"
                  />
                </div>
              </div>

              {/* Optional If-Then Section */}
              <div className="p-3 bg-[#FAF7F2] rounded-2xl border border-[#EFE8DF] space-y-2">
                <span className="font-bold text-[11px] text-[#785340] block">
                  Optional: If-Then Plan (Overcome Friction)
                </span>
                <div className="space-y-1.5">
                  <input
                    type="text"
                    placeholder="If [e.g. I feel too tired to start]..."
                    value={newTaskObstacle}
                    onChange={(e) => setNewTaskObstacle(e.target.value)}
                    className="w-full px-2.5 py-1.5 bg-white border border-[#EFE8DF] rounded-lg text-xs"
                  />
                  <input
                    type="text"
                    placeholder="Then [e.g. I will do just 10 minutes while listening to music]..."
                    value={newTaskAction}
                    onChange={(e) => setNewTaskAction(e.target.value)}
                    className="w-full px-2.5 py-1.5 bg-white border border-[#EFE8DF] rounded-lg text-xs"
                  />
                </div>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddTaskOpen(false)}
                  className="px-4 py-2 border border-[#EFE8DF] rounded-xl text-slate-600 hover:bg-slate-50 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#D96B43] hover:bg-[#C85A32] text-white font-bold rounded-xl shadow-xs transition"
                >
                  Create Task
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Task Breakdown Clarification Questions */}
      {clarifyingAssignment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl border border-[#EFE8DF] overflow-hidden flex flex-col">
            <div className="px-6 py-4 border-b border-[#EFE8DF] flex items-center justify-between bg-[#FAF7F2]">
              <div className="flex items-center gap-2">
                <HelpCircle className="w-4 h-4 text-[#D96B43]" />
                <h3 className="font-bold text-sm text-[#242B35]">Tailor Breakdown Questions</h3>
              </div>
              <button
                onClick={() => setClarifyingAssignment(null)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-md"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-xs">
              <p className="text-slate-600">
                To generate customized, non-generic micro-steps for <strong>{clarifyingAssignment.title}</strong>, AIlearna needs two quick details:
              </p>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  How familiar are you with this topic or task type?
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: "starter", label: "Beginner" },
                    { id: "familiar", label: "Intermediate" },
                    { id: "challenging", label: "Expert / Advanced" }
                  ].map((level) => (
                    <button
                      key={level.id}
                      type="button"
                      onClick={() => setClarifyingDifficulty(level.id as any)}
                      className={`py-2 px-1 rounded-xl text-center font-bold border transition ${
                        clarifyingDifficulty === level.id
                          ? "bg-[#D96B43] text-white border-[#D96B43]"
                          : "bg-white border-[#EFE8DF] text-slate-700 hover:bg-[#FAF7F2]"
                      }`}
                    >
                      {level.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  Any specific components or format (e.g. 5 pages, lab rubric, python code)?
                </label>
                <textarea
                  rows={3}
                  placeholder="e.g. Needs bibliography in APA, raw data plotted in excel, 1500 words minimum..."
                  value={clarifyingScope}
                  onChange={(e) => setClarifyingScope(e.target.value)}
                  className="w-full px-3 py-2 border border-[#EFE8DF] rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-[#D96B43]/20"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onRequestBreakdown(clarifyingAssignment.id, false);
                    setClarifyingAssignment(null);
                  }}
                  className="px-3 py-2 text-slate-500 hover:text-slate-700 text-xs font-medium"
                >
                  Skip & Use Defaults
                </button>
                <button
                  type="button"
                  onClick={handleConfirmClarification}
                  className="px-4 py-2 bg-[#D96B43] hover:bg-[#C85A32] text-white font-bold rounded-xl shadow-xs transition"
                >
                  Generate Tailored Steps
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal: If-Then / WOOP Goal Editor */}
      {editingPlanAssignment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl border border-[#EFE8DF] overflow-hidden flex flex-col">
            <div className="px-6 py-4 border-b border-[#EFE8DF] flex items-center justify-between bg-[#FAF7F2]">
              <div className="flex items-center gap-2">
                {planType === "if-then" ? (
                  <Target className="w-4 h-4 text-[#B87A14]" />
                ) : (
                  <Compass className="w-4 h-4 text-[#3B7070]" />
                )}
                <h3 className="font-bold text-sm text-[#242B35]">
                  {planType === "if-then" ? "If-Then Implementation Plan" : "WOOP Goal Setting"}
                </h3>
              </div>
              <button
                onClick={() => setEditingPlanAssignment(null)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-md"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-xs">
              <p className="text-slate-600">
                {planType === "if-then"
                  ? "Implementation intentions link a cue (friction/obstacle) with an immediate behavioral response."
                  : "WOOP (Wish, Outcome, Obstacle, Plan) harnesses mental contrasting to ground your motivation."}
              </p>

              {planType === "if-then" ? (
                <div className="space-y-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      IF (When this obstacle or friction arises):
                    </label>
                    <input
                      type="text"
                      value={ifObstacle}
                      onChange={(e) => setIfObstacle(e.target.value)}
                      className="w-full px-3 py-2 border border-[#EFE8DF] rounded-xl text-xs"
                      placeholder="e.g. If I start opening social media instead of my textbook..."
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      THEN (I will immediately take this action):
                    </label>
                    <input
                      type="text"
                      value={thenAction}
                      onChange={(e) => setThenAction(e.target.value)}
                      className="w-full px-3 py-2 border border-[#EFE8DF] rounded-xl text-xs"
                      placeholder="e.g. Then I will set a 10-minute timer and write just 3 bullet points."
                    />
                  </div>
                </div>
              ) : (
                <div className="space-y-2.5">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-700 mb-0.5">WISH (What is your goal?)</label>
                    <input
                      type="text"
                      value={woopWish}
                      onChange={(e) => setWoopWish(e.target.value)}
                      className="w-full px-2.5 py-1.5 border border-[#EFE8DF] rounded-lg text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-700 mb-0.5">OUTCOME (What is the best result?)</label>
                    <input
                      type="text"
                      value={woopOutcome}
                      onChange={(e) => setWoopOutcome(e.target.value)}
                      className="w-full px-2.5 py-1.5 border border-[#EFE8DF] rounded-lg text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-700 mb-0.5">OBSTACLE (What internal barrier might stop you?)</label>
                    <input
                      type="text"
                      value={woopObstacle}
                      onChange={(e) => setWoopObstacle(e.target.value)}
                      className="w-full px-2.5 py-1.5 border border-[#EFE8DF] rounded-lg text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-700 mb-0.5">PLAN (If obstacle, then what action?)</label>
                    <input
                      type="text"
                      value={woopPlan}
                      onChange={(e) => setWoopPlan(e.target.value)}
                      className="w-full px-2.5 py-1.5 border border-[#EFE8DF] rounded-lg text-xs"
                    />
                  </div>
                </div>
              )}

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingPlanAssignment(null)}
                  className="px-4 py-2 border border-[#EFE8DF] rounded-xl text-slate-600 hover:bg-slate-50 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSavePlan}
                  className="px-5 py-2 bg-[#D96B43] hover:bg-[#C85A32] text-white font-bold rounded-xl shadow-xs transition"
                >
                  Save Scaffold
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

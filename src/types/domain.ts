export type CoachMode = "collaborative" | "student_led" | "automated";

export type DayOfWeek = "Mon" | "Tue" | "Wed" | "Thu" | "Fri" | "Sat" | "Sun";

export const DAYS_OF_WEEK: DayOfWeek[] = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export type AppTheme = "warm" | "midnight" | "forest" | "nordic";

export interface GoogleUserProfile {
  email: string;
  name: string;
  picture?: string;
  accessToken?: string;
  isConnected: boolean;
}

export interface StudentProfile {
  name: string;
  mode: CoachMode;
  sessionCapMins: number; // default 90 (O5, O9)
  travelPaddingMins: number; // default 15 (O5, O8)
  bufferPct: number; // default 12% (10-15%) (P8)
  preferredStudyTime: "morning" | "afternoon" | "evening" | "flexible";
  nudgeCountToday: number;
  nudgeCapDaily: number; // 1 per day (A8, spreadsheet decision #9)
  consecutiveDeclines: number; // reduces frequency when high (A8)
  hasCompletedOnboarding: boolean;
  activeJourneyStage: 1 | 2 | 3 | 4 | 5 | 6; // 1. Onboard -> 2. Break -> 3. Plan -> 4. Do -> 5. Adjust -> 6. Reflect
  // Theme and preferences
  theme?: AppTheme;
  isDarkMode?: boolean;
  // Weekly planning session reminder schedule
  weeklyPlanningDay?: DayOfWeek;
  weeklyPlanningTime?: string; // "HH:MM" e.g. "14:00"
  weeklyPlanningEnabled?: boolean;
  // Variable work shift preferences (for shifting/irregular schedules)
  shiftScheduleType?: "static" | "weekly_variable" | "biweekly_rotation" | "monthly_roster";
  shiftLeadTimeWeeks?: number; // e.g. 2 or 4 weeks notice
  // Optional Google SSO profile
  googleProfile?: GoogleUserProfile;
}

export interface Course {
  id: string;
  name: string;
  code: string;
  color: string;
  badgeLabel: string; // for accessibility (X3)
}

export interface IfThenPlan {
  obstacle: string;
  plan: string;
  author?: "student" | "coach_suggested";
}

export interface WOOPGoal {
  id?: string;
  wish: string;
  outcome: string;
  obstacle: string;
  plan: string;
  targetDay?: DayOfWeek;
}

export interface FixedCommitment {
  id: string;
  title: string; // constraint-focused (e.g. "Work Shift", "Lecture", "House Chores")
  dayOfWeek: DayOfWeek;
  startTime: string; // "HH:MM" 24h
  endTime: string; // "HH:MM" 24h
  travelPaddingMinutes: number; // default 15 (O8)
  locked: boolean; // default true, can be unlocked/cleared upon student review
  category: "class" | "job" | "obligation" | "general";
  isGoogleCalendarEvent?: boolean;
  googleEventId?: string;
  monthDate?: string; // YYYY-MM-DD for monthly calendar support
}

export interface AssignmentStep {
  id: string;
  assignmentId: string;
  title: string;
  estimatedMins: number; // (B2)
  status: "todo" | "in_progress" | "done"; // (D2)
  actualTimeCheck?: "less" | "about" | "more"; // (D4)
  order: number;
}

export interface Assignment {
  id: string;
  courseId: string; // course id or "general"
  title: string;
  dueDate: string; // ISO date string YYYY-MM-DD
  dueDay: DayOfWeek;
  dueTime: string; // "HH:MM"
  estimatedTotalMins: number;
  status: "scoping" | "scheduled" | "completed";
  category?: "course" | "general" | "chore" | "wellness";
  steps: AssignmentStep[]; // (B1)
  ifThenPlan?: IfThenPlan;
  woop?: WOOPGoal;
  sourceLine?: string; // from syllabus extraction (O3)
}

export interface StudyBlock {
  id: string;
  assignmentId?: string;
  stepId?: string;
  title: string;
  courseId?: string;
  dayOfWeek: DayOfWeek;
  startTime: string; // "HH:MM"
  endTime: string; // "HH:MM"
  durationMins: number;
  isProtectedRest?: boolean; // (P9)
  isTrialGuess?: boolean; // (P6)
  isStudentAuthored?: boolean; // (Student-led mode R5)
  monthDate?: string; // YYYY-MM-DD for monthly scheduling
  isGoogleSynced?: boolean;
}

export interface PlanDiffItem {
  id: string;
  type: "add" | "remove" | "move";
  block: StudyBlock;
  previousSlot?: { dayOfWeek: DayOfWeek; startTime: string; endTime: string };
  reason: string;
}

export interface PlanDiffPreviewData {
  id: string;
  title: string;
  summary: string;
  overloadWarning?: string; // (P4)
  tradeoffOptions?: { id: string; label: string; action: string }[];
  diffs: PlanDiffItem[];
  proposedBlocks: StudyBlock[];
}

export interface SyllabusCandidateItem {
  id: string;
  courseName: string;
  title: string;
  dueDate: string;
  dueTime: string;
  estimatedHours: number;
  sourceLine: string;
  needsClarification: boolean;
  clarificationNote?: string;
  confirmed: boolean;
}

export interface AgenticActionPayload {
  type: "add_study_block" | "add_assignment" | "clear_schedule" | "reschedule_day";
  data: {
    studyBlock?: {
      title: string;
      dayOfWeek: DayOfWeek;
      startTime: string;
      endTime: string;
      courseId?: string;
      durationMins?: number;
      monthDate?: string;
    };
    assignment?: {
      title: string;
      courseId?: string;
      dueDay: DayOfWeek;
      dueDate?: string;
      category?: "course" | "general" | "chore" | "wellness";
      steps: { title: string; estimatedMins: number }[];
      ifThenPlan?: IfThenPlan;
    };
    clearTarget?: {
      scope: "all" | "study_blocks_only" | "day";
      day?: DayOfWeek;
      date?: string;
    };
  };
  summary: string;
  requiresApproval: true; // Human-in-the-loop explicit consent, NO EXCEPTIONS
  approved?: boolean;
}

export interface CoachMessage {
  id: string;
  sender: "coach" | "student" | "system";
  text: string;
  timestamp: string;
  stage?: number;
  reasoning?: string; // AI coach visible reasoning process
  whyExplanation?: string; // (X2)
  agenticAction?: AgenticActionPayload; // Agentic creation or modification with approval
  isActionApplied?: boolean;
  actions?: {
    id: string;
    label: string;
    variant: "primary" | "secondary" | "subtle";
    payload?: any;
  }[];
}

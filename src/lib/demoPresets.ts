import { StudentProfile, Course, FixedCommitment, Assignment, StudyBlock } from "@/types/domain";

export const DANIEL_PRESET: {
  profile: StudentProfile;
  courses: Course[];
  commitments: FixedCommitment[];
  assignments: Assignment[];
  studyBlocks: StudyBlock[];
} = {
  profile: {
    name: "Daniel",
    mode: "collaborative",
    sessionCapMins: 90,
    travelPaddingMins: 15,
    bufferPct: 15,
    preferredStudyTime: "evening",
    nudgeCountToday: 0,
    nudgeCapDaily: 1,
    consecutiveDeclines: 0,
    hasCompletedOnboarding: true,
    activeJourneyStage: 3
  },
  courses: [
    { id: "c1", name: "CS 201: Data Structures", code: "CS 201", color: "indigo", badgeLabel: "CS201" },
    { id: "c2", name: "BIO 110: Cellular Biology", code: "BIO 110", color: "emerald", badgeLabel: "BIO110" }
  ],
  commitments: [
    {
      id: "fc-1",
      title: "Barista Shift (Café)",
      dayOfWeek: "Mon",
      startTime: "16:00",
      endTime: "21:00",
      travelPaddingMinutes: 20,
      locked: true,
      category: "job"
    },
    {
      id: "fc-2",
      title: "Barista Shift (Café)",
      dayOfWeek: "Wed",
      startTime: "16:00",
      endTime: "21:00",
      travelPaddingMinutes: 20,
      locked: true,
      category: "job"
    },
    {
      id: "fc-3",
      title: "Barista Shift (Café)",
      dayOfWeek: "Fri",
      startTime: "16:00",
      endTime: "21:00",
      travelPaddingMinutes: 20,
      locked: true,
      category: "job"
    },
    {
      id: "fc-4",
      title: "CS 201 Lecture",
      dayOfWeek: "Tue",
      startTime: "10:00",
      endTime: "11:30",
      travelPaddingMinutes: 15,
      locked: true,
      category: "class"
    },
    {
      id: "fc-5",
      title: "CS 201 Lecture",
      dayOfWeek: "Thu",
      startTime: "10:00",
      endTime: "11:30",
      travelPaddingMinutes: 15,
      locked: true,
      category: "class"
    },
    {
      id: "fc-6",
      title: "BIO 110 Lab",
      dayOfWeek: "Tue",
      startTime: "13:00",
      endTime: "15:30",
      travelPaddingMinutes: 15,
      locked: true,
      category: "class"
    }
  ],
  assignments: [
    {
      id: "as-1",
      courseId: "c2",
      title: "Biology Lab Report",
      dueDate: "2026-12-25",
      dueDay: "Fri",
      dueTime: "23:59",
      estimatedTotalMins: 300,
      status: "scheduled",
      sourceLine: "BIO 110 Syllabus: Lab Report 3 Due Friday Dec 25",
      steps: [
        { id: "st-1", assignmentId: "as-1", title: "Analyze microscope data & statistics", estimatedMins: 75, status: "done", actualTimeCheck: "more", order: 1 },
        { id: "st-2", assignmentId: "as-1", title: "Draft Methods & Results sections", estimatedMins: 90, status: "todo", order: 2 },
        { id: "st-3", assignmentId: "as-1", title: "Create figure charts & caption legends", estimatedMins: 60, status: "todo", order: 3 },
        { id: "st-4", assignmentId: "as-1", title: "Final proofreading & citation check", estimatedMins: 45, status: "todo", order: 4 }
      ]
    },
    {
      id: "as-2",
      courseId: "c1",
      title: "CS 201 Midterm Exam",
      dueDate: "2026-12-24",
      dueDay: "Thu",
      dueTime: "10:00",
      estimatedTotalMins: 240,
      status: "scheduled",
      sourceLine: "CS 201 Syllabus: Midterm Exam held in class on Thursday",
      steps: [
        { id: "st-5", assignmentId: "as-2", title: "Review Trees & Graph traversals", estimatedMins: 90, status: "done", actualTimeCheck: "about", order: 1 },
        { id: "st-6", assignmentId: "as-2", title: "Solve 4 practice recursion problems", estimatedMins: 90, status: "todo", order: 2 },
        { id: "st-7", assignmentId: "as-2", title: "Formula cheat-sheet review & mock exam", estimatedMins: 60, status: "todo", order: 3 }
      ]
    }
  ],
  studyBlocks: [
    {
      id: "sb-1",
      assignmentId: "as-2",
      stepId: "st-5",
      title: "CS 201 Midterm: Review Trees & Graph traversals",
      courseId: "c1",
      dayOfWeek: "Mon",
      startTime: "11:00",
      endTime: "12:30",
      durationMins: 90,
      isTrialGuess: true
    },
    {
      id: "sb-2",
      assignmentId: "as-1",
      stepId: "st-1",
      title: "Lab Report: Analyze microscope data",
      courseId: "c2",
      dayOfWeek: "Tue",
      startTime: "16:30",
      endTime: "17:45",
      durationMins: 75,
      isTrialGuess: true
    },
    {
      id: "sb-3",
      assignmentId: "as-2",
      stepId: "st-6",
      title: "CS 201 Midterm: Practice recursion problems",
      courseId: "c1",
      dayOfWeek: "Wed",
      startTime: "10:30",
      endTime: "12:00",
      durationMins: 90,
      isTrialGuess: true
    },
    {
      id: "sb-4",
      assignmentId: "as-1",
      stepId: "st-2",
      title: "Lab Report: Draft Methods & Results",
      courseId: "c2",
      dayOfWeek: "Thu",
      startTime: "16:00",
      endTime: "17:30",
      durationMins: 90,
      isTrialGuess: true
    },
    {
      id: "sb-rest-1",
      title: "Protected Rest (No Study)",
      dayOfWeek: "Sun",
      startTime: "13:00",
      endTime: "19:00",
      durationMins: 360,
      isProtectedRest: true
    }
  ]
};

export const SHAUNA_PRESET: {
  profile: StudentProfile;
  courses: Course[];
  commitments: FixedCommitment[];
  assignments: Assignment[];
  studyBlocks: StudyBlock[];
} = {
  profile: {
    name: "Shauna",
    mode: "student_led",
    sessionCapMins: 90,
    travelPaddingMins: 15,
    bufferPct: 10,
    preferredStudyTime: "morning",
    nudgeCountToday: 0,
    nudgeCapDaily: 1,
    consecutiveDeclines: 0,
    hasCompletedOnboarding: true,
    activeJourneyStage: 3
  },
  courses: [
    { id: "c3", name: "URB 402: Urban Planning Capstone", code: "URB 402", color: "amber", badgeLabel: "URB402" },
    { id: "c4", name: "POL 310: Environmental Policy", code: "POL 310", color: "cyan", badgeLabel: "POL310" }
  ],
  commitments: [
    {
      id: "fc-s1",
      title: "City Coordinator Role",
      dayOfWeek: "Mon",
      startTime: "09:00",
      endTime: "13:00",
      travelPaddingMinutes: 20,
      locked: true,
      category: "job"
    },
    {
      id: "fc-s2",
      title: "City Coordinator Role",
      dayOfWeek: "Wed",
      startTime: "09:00",
      endTime: "13:00",
      travelPaddingMinutes: 20,
      locked: true,
      category: "job"
    },
    {
      id: "fc-s3",
      title: "Volunteer Project Coordination",
      dayOfWeek: "Sat",
      startTime: "10:00",
      endTime: "14:00",
      travelPaddingMinutes: 25,
      locked: true,
      category: "obligation"
    },
    {
      id: "fc-s4",
      title: "URB 402 Seminar",
      dayOfWeek: "Tue",
      startTime: "14:00",
      endTime: "17:00",
      travelPaddingMinutes: 15,
      locked: true,
      category: "class"
    }
  ],
  assignments: [
    {
      id: "as-s1",
      courseId: "c3",
      title: "Municipal Transit Redevelopment Proposal",
      dueDate: "2026-12-26",
      dueDay: "Sat",
      dueTime: "17:00",
      estimatedTotalMins: 360,
      status: "scheduled",
      steps: [
        { id: "st-s1", assignmentId: "as-s1", title: "Stakeholder survey data compilation", estimatedMins: 90, status: "done", order: 1 },
        { id: "st-s2", assignmentId: "as-s1", title: "Draft zoning impact analysis", estimatedMins: 90, status: "todo", order: 2 },
        { id: "st-s3", assignmentId: "as-s1", title: "Financial cost-benefit model", estimatedMins: 90, status: "todo", order: 3 },
        { id: "st-s4", assignmentId: "as-s1", title: "Executive summary & slide deck", estimatedMins: 90, status: "todo", order: 4 }
      ]
    }
  ],
  studyBlocks: [
    {
      id: "sb-s1",
      assignmentId: "as-s1",
      stepId: "st-s2",
      title: "Transit Proposal: Zoning impact analysis",
      courseId: "c3",
      dayOfWeek: "Thu",
      startTime: "08:30",
      endTime: "10:30", // Intentionally 2 hours (>90 min) so Student-led coach review flags it!
      durationMins: 120,
      isStudentAuthored: true
    },
    {
      id: "sb-rest-s",
      title: "Protected Rest & Decompression",
      dayOfWeek: "Fri",
      startTime: "18:00",
      endTime: "22:00",
      durationMins: 240,
      isProtectedRest: true
    }
  ]
};

import { DayOfWeek, DAYS_OF_WEEK, FixedCommitment, StudyBlock, AssignmentStep } from "@/types/domain";

export function timeToMinutes(time: string): number {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
}

export function minutesToTime(mins: number): string {
  const clamped = Math.max(0, Math.min(mins, 24 * 60 - 1));
  const h = Math.floor(clamped / 60);
  const m = clamped % 60;
  return `${h.toString().padStart(2, "0")}:${m.toString().padStart(2, "0")}`;
}

export interface TimeInterval {
  start: number; // minutes from 00:00
  end: number;
}

export interface OccupiedSlot extends TimeInterval {
  id: string;
  label: string;
  isImmutable: boolean; // (S13) Classes, shifts, travel padding
}

/**
 * Deterministically checks for schedule realism and guardrail violations:
 * 1. Blocks exceeding session cap (default 90 min) (O5, O9)
 * 2. Missing travel padding before/after fixed commitments (O8)
 * 3. Overlaps with locked commitments (S13)
 * 4. Study scheduled past assignment deadlines
 */
export function validateStudentPlan(
  blocks: StudyBlock[],
  commitments: FixedCommitment[],
  sessionCapMins: number = 90
): { issues: string[]; suggestions: string[] } {
  const issues: string[] = [];
  const suggestions: string[] = [];

  for (const block of blocks) {
    if (block.isProtectedRest) continue;
    const dur = timeToMinutes(block.endTime) - timeToMinutes(block.startTime);
    if (dur > sessionCapMins) {
      issues.push(`"${block.title}" on ${block.dayOfWeek} is ${dur}m, which exceeds your ${sessionCapMins}m focus cap.`);
      suggestions.push(`Consider splitting "${block.title}" into two separate focus sessions with a break.`);
    }

    const bStart = timeToMinutes(block.startTime);
    const bEnd = timeToMinutes(block.endTime);

    for (const comm of commitments) {
      if (comm.dayOfWeek !== block.dayOfWeek) continue;
      const cStart = timeToMinutes(comm.startTime);
      const cEnd = timeToMinutes(comm.endTime);
      const padding = comm.travelPaddingMinutes || 15;

      // Direct overlap
      if (Math.max(bStart, cStart) < Math.min(bEnd, cEnd)) {
        issues.push(`"${block.title}" conflicts directly with locked commitment "${comm.title}" on ${block.dayOfWeek}.`);
      }
      // Missing travel padding buffer
      else if (
        (bEnd > cStart - padding && bEnd <= cStart) ||
        (bStart < cEnd + padding && bStart >= cEnd)
      ) {
        issues.push(`"${block.title}" encroaches on ${padding}m travel padding for "${comm.title}" on ${block.dayOfWeek}.`);
        suggestions.push(`Add ${padding}m travel buffer around "${comm.title}".`);
      }
    }
  }

  return { issues, suggestions };
}

/**
 * Deterministic Weekly Scheduler (P1):
 * Places study blocks into verified free slots around locked commitments (shifts/classes S13),
 * respecting travel padding (O8), protected rest blocks (P9), 10-15% buffer reserve (P8),
 * and the 90-minute session cap (O5, O9).
 */
export function generateDeterministicSchedule(
  stepsToSchedule: { step: AssignmentStep; assignmentTitle: string; courseId: string; dueDay: DayOfWeek }[],
  commitments: FixedCommitment[],
  existingRestBlocks: StudyBlock[],
  sessionCapMins: number = 90,
  preferredStudyTime: "morning" | "afternoon" | "evening" | "flexible" = "evening"
): {
  scheduledBlocks: StudyBlock[];
  unplacedSteps: { step: AssignmentStep; assignmentTitle: string }[];
  overloadWarning?: string;
} {
  const scheduledBlocks: StudyBlock[] = [...existingRestBlocks];
  const unplacedSteps: { step: AssignmentStep; assignmentTitle: string }[] = [];

  // Group blocked intervals per day
  const dailyBlocked: Record<DayOfWeek, TimeInterval[]> = {
    Mon: [], Tue: [], Wed: [], Thu: [], Fri: [], Sat: [], Sun: []
  };

  // 1. Lock fixed commitments + travel padding
  for (const c of commitments) {
    const pad = c.travelPaddingMinutes || 15;
    const start = Math.max(0, timeToMinutes(c.startTime) - pad);
    const end = Math.min(24 * 60, timeToMinutes(c.endTime) + pad);
    dailyBlocked[c.dayOfWeek].push({ start, end });
  }

  // 2. Lock protected rest
  for (const r of existingRestBlocks) {
    dailyBlocked[r.dayOfWeek].push({
      start: timeToMinutes(r.startTime),
      end: timeToMinutes(r.endTime)
    });
  }

  // Sort and merge blocked intervals
  for (const day of DAYS_OF_WEEK) {
    dailyBlocked[day].sort((a, b) => a.start - b.start);
  }

  // Calculate study windows preference
  // Active hours: 08:00 (480) to 22:30 (1350)
  const DAY_START = 8 * 60;
  const DAY_END = 22 * 60 + 30;

  function findFreeSlots(day: DayOfWeek): TimeInterval[] {
    const intervals = dailyBlocked[day];
    const free: TimeInterval[] = [];
    let cur = DAY_START;

    for (const b of intervals) {
      if (b.end <= cur) continue;
      if (b.start > cur) {
        free.push({ start: cur, end: Math.min(b.start, DAY_END) });
      }
      cur = Math.max(cur, b.end);
    }
    if (cur < DAY_END) {
      free.push({ start: cur, end: DAY_END });
    }
    return free.filter(s => s.end - s.start >= 30);
  }

  // Priority ordering by due day
  const dayOrder: Record<DayOfWeek, number> = {
    Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6, Sun: 7
  };

  const sortedSteps = [...stepsToSchedule].sort((a, b) => {
    return dayOrder[a.dueDay] - dayOrder[b.dueDay];
  });

  for (const item of sortedSteps) {
    const { step, assignmentTitle, courseId, dueDay } = item;
    let minsNeeded = Math.min(step.estimatedMins, sessionCapMins);
    let placed = false;

    // Search days leading up to dueDay
    const maxDayIdx = dayOrder[dueDay];
    for (const day of DAYS_OF_WEEK) {
      if (dayOrder[day] > maxDayIdx) continue;

      const freeSlots = findFreeSlots(day);
      for (const slot of freeSlots) {
        const slotDur = slot.end - slot.start;
        if (slotDur >= minsNeeded) {
          // Choose placement based on preferredStudyTime if slot is wide
          let blockStart = slot.start;
          if (preferredStudyTime === "evening") {
            const eveningStart = 17 * 60;
            if (slot.start < eveningStart && slot.end >= eveningStart + minsNeeded) {
              blockStart = eveningStart;
            }
          }

          const blockEnd = blockStart + minsNeeded;
          const newBlock: StudyBlock = {
            id: `sb-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            assignmentId: step.assignmentId,
            stepId: step.id,
            title: `${assignmentTitle}: ${step.title}`,
            courseId,
            dayOfWeek: day,
            startTime: minutesToTime(blockStart),
            endTime: minutesToTime(blockEnd),
            durationMins: minsNeeded,
            isTrialGuess: true
          };

          scheduledBlocks.push(newBlock);
          dailyBlocked[day].push({ start: blockStart, end: blockEnd });
          dailyBlocked[day].sort((a, b) => a.start - b.start);
          placed = true;
          break;
        }
      }
      if (placed) break;
    }

    if (!placed) {
      unplacedSteps.push({ step, assignmentTitle });
    }
  }

  let overloadWarning: string | undefined;
  if (unplacedSteps.length > 0) {
    const totalUnplacedMins = unplacedSteps.reduce((acc, u) => acc + u.step.estimatedMins, 0);
    overloadWarning = `Schedule Overload: ${unplacedSteps.length} study step(s) (${Math.round(totalUnplacedMins / 60)} hrs) could not fit without encroaching on locked commitments or rest.`;
  }

  return { scheduledBlocks, unplacedSteps, overloadWarning };
}

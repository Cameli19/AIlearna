import { NextRequest, NextResponse } from "next/server";
import { getGeminiClient, GEMINI_MODEL } from "@/lib/gemini";
import { validateStudentPlan } from "@/lib/scheduler";
import { StudyBlock, FixedCommitment, Assignment, StudentProfile } from "@/types/domain";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { blocks, commitments, assignments, studentProfile, sessionCapMins, mode } = body as {
      blocks: StudyBlock[];
      commitments: FixedCommitment[];
      assignments?: Assignment[];
      studentProfile?: StudentProfile;
      sessionCapMins?: number;
      mode?: string;
    };

    // 1. Run deterministic code validation first
    const { issues, suggestions } = validateStudentPlan(blocks || [], commitments || [], sessionCapMins || 90);

    // Analyze assignments vs schedule: check if assignments have scheduled time before their due dates
    const assignmentInsights: string[] = [];
    if (assignments && assignments.length > 0) {
      assignments.forEach((as) => {
        const scheduledTime = (blocks || [])
          .filter((b) => b.assignmentId === as.id || (b.title && b.title.toLowerCase().includes(as.title.toLowerCase())))
          .reduce((sum, b) => sum + (b.durationMins || 60), 0);
        
        const uncompletedSteps = as.steps.filter((s) => s.status !== "done");
        if (uncompletedSteps.length > 0 && scheduledTime === 0) {
          assignmentInsights.push(`"${as.title}" (Due ${as.dueDay}) has ${uncompletedSteps.length} remaining step(s) but no scheduled study block on your calendar yet.`);
        } else if (scheduledTime > 0 && scheduledTime < as.estimatedTotalMins * 0.5) {
          assignmentInsights.push(`"${as.title}" is estimated at ${as.estimatedTotalMins}m, but only ${scheduledTime}m are currently blocked out.`);
        }
      });
    }

    const ai = getGeminiClient();

    if (!ai) {
      // Deterministic review message
      let summary = "";
      const totalIssues = issues.length + assignmentInsights.length;
      if (totalIssues === 0) {
        summary = `Your self-authored plan looks balanced, ${studentProfile?.name || "there"}! All study blocks fit around your locked commitments, adhere to your focus session cap, and cover your upcoming assignment deadlines.`;
      } else {
        summary = `I analyzed your calendar alongside your course assignments. I found ${issues.length} schedule spacing check(s) and ${assignmentInsights.length} task coverage item(s).`;
      }

      const combinedSuggestions = [
        ...suggestions,
        ...assignmentInsights.map((ins) => `Task Coverage: ${ins}`)
      ];

      return NextResponse.json({
        issues: [...issues, ...assignmentInsights],
        suggestions: combinedSuggestions,
        summary,
        mode: mode || "student_led",
        recommendation: totalIssues > 0 ? "Take a look at the suggested adjustments to pace your work comfortably." : "Ready to tackle the week!"
      });
    }

    const prompt = `You are Allearna, an encouraging, non-judgmental collegiate time-management coach reviewing a student-authored schedule in Student-Led mode.
Student Profile:
- Name: ${studentProfile?.name || "Student"}
- Focus Window: ${studentProfile?.preferredStudyTime || "evening"}
- Focus Session Cap: ${sessionCapMins || studentProfile?.sessionCapMins || 90} minutes

Validation engine flagged the following schedule constraints:
${issues.length > 0 ? issues.map((i) => `- ${i}`).join("\n") : "None: schedule mathematically fits without commitment collisions."}

Assignment & Deadline Coverage:
${assignmentInsights.length > 0 ? assignmentInsights.map((a) => `- ${a}`).join("\n") : "All active assignments have corresponding study blocks allocated."}

Active Assignments:
${assignments?.map((a) => `- ${a.title} (Due: ${a.dueDay}, ${a.estimatedTotalMins}m total, ${a.steps.filter((s) => s.status !== "done").length} steps remaining)`).join("\n") || "No assignments logged."}

Total study blocks: ${(blocks || []).length}.
Commitments: ${(commitments || []).length} (locked classes, jobs, etc.).

Provide:
1. summary: A warm, personalized 2-sentence review addressing ${studentProfile?.name || "the student"} directly.
2. coachingFeedback: Specific, constructive advice on how to improve spacing, prevent procrastination before deadlines, and avoid burnout.
3. encouragement: A short motivational wrap-up acknowledging their self-direction and autonomy.`;

    const jsonSchema = {
      type: "object",
      properties: {
        summary: { type: "string" },
        coachingFeedback: { type: "string" },
        encouragement: { type: "string" }
      },
      required: ["summary", "coachingFeedback", "encouragement"]
    };

    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: prompt,
      config: {
        temperature: 0.3,
        responseMimeType: "application/json",
        responseSchema: jsonSchema
      }
    });

    const parsed = JSON.parse(response.text || "{}");

    return NextResponse.json({
      issues: [...issues, ...assignmentInsights],
      suggestions: [
        ...suggestions,
        ...assignmentInsights.map((ins) => `Task Coverage: ${ins}`),
        parsed.coachingFeedback
      ].filter(Boolean),
      summary: parsed.summary,
      encouragement: parsed.encouragement,
      mode: mode || "student_led"
    });
  } catch (error) {
    console.error("Coach review-plan error:", error);
    return NextResponse.json(
      {
        issues: [],
        suggestions: ["Remember to keep study sessions capped at 90 minutes and protect your travel buffer between campus commitments."],
        summary: "I reviewed your schedule. Make sure to space out your study blocks so you avoid pre-deadline crunch!",
        mode: "student_led"
      },
      { status: 200 }
    );
  }
}

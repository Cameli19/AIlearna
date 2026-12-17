import { NextRequest, NextResponse } from "next/server";
import { getGeminiClient, GEMINI_MODEL } from "@/lib/gemini";
import { validateStudentPlan } from "@/lib/scheduler";
import { StudyBlock, FixedCommitment } from "@/types/domain";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { blocks, commitments, sessionCapMins, mode } = body as {
      blocks: StudyBlock[];
      commitments: FixedCommitment[];
      sessionCapMins?: number;
      mode?: string;
    };

    // 1. Run deterministic code validation first (S6, S13)
    const { issues, suggestions } = validateStudentPlan(blocks, commitments, sessionCapMins || 90);

    const ai = getGeminiClient();

    if (!ai) {
      // Deterministic review message
      let summary = "";
      if (issues.length === 0) {
        summary = "Your plan looks solid! All study blocks fit comfortably around your locked commitments with adequate travel buffer and under your 90-minute focus cap.";
      } else {
        summary = `I noticed ${issues.length} potential friction point(s) in your self-authored schedule. Let's make sure you don't burn out or hit scheduling crunch.`;
      }

      return NextResponse.json({
        issues,
        suggestions,
        summary,
        mode: mode || "student_led",
        recommendation: issues.length > 0 ? "Adjust the flagged blocks before locking in your week." : "Ready to approve!"
      });
    }

    const prompt = `You are an encouraging, non-judgmental student time-management coach reviewing a student-authored schedule (Student-led mode).
Validation engine flagged the following deterministic issues:
${issues.length > 0 ? issues.map(i => `- ${i}`).join("\n") : "None: schedule mathematically fits."}

Suggestions from scheduler:
${suggestions.map(s => `- ${s}`).join("\n")}

Total study blocks: ${blocks.length}.
Commitments: ${commitments.length} (classes, jobs, etc.).

Provide:
1. summary: A warm, concise 2-sentence review of the student's plan.
2. coachingFeedback: Constructive advice on how to improve spacing and avoid burnout.
3. encouragement: A short motivational wrap-up acknowledging their autonomy.`;

    const jsonSchema = {
      type: "object",
      properties: {
        summary: { type: "string" },
        coachingFeedback: { type: "string" },
        encouragement: { type: "string" }
      },
      required: ["summary", "coachingFeedback", "encouragement"]
    };

    const response = await ai.interactions.create({
      model: GEMINI_MODEL,
      system_instruction: "You are an agentic AI student coach that supports student autonomy. Give constructive, compassionate scheduling feedback.",
      input: prompt,
      response_format: {
        type: "text",
        mime_type: "application/json",
        schema: jsonSchema
      }
    });

    const parsed = JSON.parse(response.output_text || "{}");

    return NextResponse.json({
      issues,
      suggestions,
      summary: parsed.summary || (issues.length ? "Found a few scheduling overlaps." : "Great job planning your week."),
      coachingFeedback: parsed.coachingFeedback || "",
      encouragement: parsed.encouragement || "You're in control of your time."
    });
  } catch (err: any) {
    console.error("Plan review error:", err);
    return NextResponse.json({ error: err.message || "Failed to review plan" }, { status: 500 });
  }
}

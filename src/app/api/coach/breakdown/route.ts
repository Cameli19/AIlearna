import { NextRequest, NextResponse } from "next/server";
import { getGeminiClient, GEMINI_MODEL } from "@/lib/gemini";
import { AssignmentStep } from "@/types/domain";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { assignmentTitle, courseName, totalHours, mode, showMeRequested } = body;

    const ai = getGeminiClient();

    if (!ai) {
      // Deterministic breakdown fallback
      const defaultSteps: AssignmentStep[] = [
        { id: `step-${Date.now()}-1`, assignmentId: "temp", title: "Review instructions & gather source materials", estimatedMins: 60, status: "todo", order: 1 },
        { id: `step-${Date.now()}-2`, assignmentId: "temp", title: "Create outline and draft key sections", estimatedMins: 90, status: "todo", order: 2 },
        { id: `step-${Date.now()}-3`, assignmentId: "temp", title: "Refine figures/code and run self-checks", estimatedMins: 75, status: "todo", order: 3 },
        { id: `step-${Date.now()}-4`, assignmentId: "temp", title: "Final proofreading & formatting submission", estimatedMins: 45, status: "todo", order: 4 }
      ];

      return NextResponse.json({
        steps: defaultSteps,
        coachingAdvice: mode === "student_led"
          ? "In Student-led mode, I've outlined a scaffold. Notice how each chunk is capped at 90m to avoid cognitive burnout."
          : "Here is a realistic breakdown for your assignment. In Collaborative mode, you can adjust any time estimate before approving.",
        whyExplanation: "Breaking large assignments into sub-90m milestones prevents last-minute cramming."
      });
    }

    const systemPrompt = `You are an expert student executive-functioning coach.
Your goal is to break down an academic assignment into 3-5 manageable, actionable steps.
Guidelines:
1. Each step must have a realistic time estimate in minutes (capped at 90 minutes per session to prevent burnout).
2. Give actionable verbs (e.g. "Draft", "Review", "Calculate", "Format").
3. Respect the student's mode: ${mode || "collaborative"}.
${showMeRequested ? "The student requested 'Show me' for the first step: provide a specific example of what doing that step looks like." : ""}
Return valid JSON matching the schema.`;

    const jsonSchema = {
      type: "object",
      properties: {
        steps: {
          type: "array",
          items: {
            type: "object",
            properties: {
              title: { type: "string" },
              estimatedMins: { type: "integer" }
            },
            required: ["title", "estimatedMins"]
          }
        },
        coachingAdvice: { type: "string" },
        whyExplanation: { type: "string" }
      },
      required: ["steps", "coachingAdvice", "whyExplanation"]
    };

    const response = await ai.interactions.create({
      model: GEMINI_MODEL,
      system_instruction: systemPrompt,
      input: `Break down: Course "${courseName || "General"}", Assignment: "${assignmentTitle}", Target Total Hours: ${totalHours || 4} hours.`,
      response_format: {
        type: "text",
        mime_type: "application/json",
        schema: jsonSchema
      }
    });

    const parsed = JSON.parse(response.output_text || "{}");
    const steps: AssignmentStep[] = (parsed.steps || []).map((s: any, idx: number) => ({
      id: `step-${Date.now()}-${idx}`,
      assignmentId: "temp",
      title: s.title,
      estimatedMins: Math.min(s.estimatedMins || 60, 90),
      status: "todo",
      order: idx + 1
    }));

    return NextResponse.json({
      steps,
      coachingAdvice: parsed.coachingAdvice || "Breakdown generated.",
      whyExplanation: parsed.whyExplanation || "Capping study steps at 90 minutes keeps focus sustainable."
    });
  } catch (err: any) {
    console.error("Breakdown error:", err);
    return NextResponse.json({ error: err.message || "Failed to break down assignment" }, { status: 500 });
  }
}

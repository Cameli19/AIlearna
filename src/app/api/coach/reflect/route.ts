import { NextRequest, NextResponse } from "next/server";
import { getGeminiClient, GEMINI_MODEL } from "@/lib/gemini";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { mode, actualVersusPlanned, completedTasksCount, missedOrOverrunCount, studentReflectionText } = body;

    const ai = getGeminiClient();

    if (!ai) {
      if (mode === "student_led") {
        return NextResponse.json({
          coachPrompt: "Looking back at the week you planned, did your estimates feel realistic? What would you change for next week?",
          praise: "You took full ownership of your scheduling this week. Reviewing where time differed is how expert planners refine their intuition.",
          actionableTip: "Compare tasks that took longer against your initial estimates and add 15 minutes of padding for those categories next week."
        });
      } else {
        return NextResponse.json({
          coachPrompt: "Was this week realistic? (Yes / Mostly / Needs adjustment)",
          praise: `Great progress! You checked off ${completedTasksCount || 3} study milestone(s).`,
          actionableTip: "We're still learning your natural pace. Next week we will calibrate your task sizes based on your actual time checks."
        });
      }
    }

    const systemPrompt = `You are an empathetic AI student coach conducting an end-of-week reflection.
Mode: ${mode || "collaborative"}.
Student performance summary:
- Completed milestones: ${completedTasksCount || 0}
- Overrun or missed tasks: ${missedOrOverrunCount || 0}
- Student reflection note: "${studentReflectionText || "Felt manageable overall."}"

Tone guidelines:
- Never guilt or shame the student.
- Frame variance as valuable data to improve future guesses.
- If in Student-led mode, prompt deeper self-reflection. If in Collaborative mode, offer a supportive 1-question check-in.`;

    const jsonSchema = {
      type: "object",
      properties: {
        coachPrompt: { type: "string" },
        praise: { type: "string" },
        actionableTip: { type: "string" }
      },
      required: ["coachPrompt", "praise", "actionableTip"]
    };

    const response = await ai.interactions.create({
      model: GEMINI_MODEL,
      system_instruction: systemPrompt,
      input: "Conduct weekly reflection.",
      response_format: {
        type: "text",
        mime_type: "application/json",
        schema: jsonSchema
      }
    });

    const parsed = JSON.parse(response.output_text || "{}");
    return NextResponse.json(parsed);
  } catch (err: any) {
    console.error("Reflection error:", err);
    return NextResponse.json({ error: err.message || "Failed to generate reflection" }, { status: 500 });
  }
}
